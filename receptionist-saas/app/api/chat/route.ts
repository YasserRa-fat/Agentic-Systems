import { createAnthropic } from '@ai-sdk/anthropic';
import { createOpenRouter } from '@openrouter/ai-sdk-provider';
import { streamText } from 'ai';
import { after, NextRequest } from 'next/server';

import { calculateCostCents, checkBudgetStatus, logCost } from '@/lib/ai/cost-tracker';
import { buildChatSystemPrompt } from '@/lib/ai/prompts';
import { selectModel } from '@/lib/ai/router';
import { LEAD_TRIGGER_MESSAGE_COUNT, MODEL_TIERS } from '@/lib/constants';
import { getBusinessById } from '@/lib/db/queries/businesses';
import { getFaqsByBusiness } from '@/lib/db/queries/faqs';
import { getActiveKnowledge } from '@/lib/db/queries/knowledge';
import { upsertMessage } from '@/lib/db/queries/messages';
import { getActivePersona } from '@/lib/db/queries/personas';
import { getSession, incrementMessageCount } from '@/lib/db/queries/sessions';
import { checkRateLimit } from '@/lib/rate-limit';
import { estimateTokens, generateId } from '@/lib/utils';
import { ChatRequestSchema } from '@/lib/validations/chat';

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const parsed = ChatRequestSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: parsed.error.flatten() }, { status: 422 });
  }

  const { session_id, business_id, message, message_id, conversation_history } = parsed.data;

  const sanitizedMessage = message.replace(/<[^>]+>/g, '').trim().slice(0, 2000);

  const session = await getSession(session_id);
  if (!session || session.business_id !== business_id) {
    return Response.json({ error: 'Invalid session' }, { status: 403 });
  }

  const rateLimit = await checkRateLimit({ sessionId: session_id });
  if (!rateLimit.allowed) {
    return Response.json(
      {
        error: "You've sent a lot of messages! Take a breather and try again in a bit.",
        reset_at: rateLimit.resetAt,
      },
      {
        status: 429,
        headers: { 'Retry-After': Math.ceil((rateLimit.resetAt.getTime() - Date.now()) / 1000).toString() },
      }
    );
  }

  const business = await getBusinessById(business_id);
  if (!business || business.onboarding_status !== 'active') {
    return Response.json({ error: 'Chatbot not available' }, { status: 404 });
  }

  const budget = await checkBudgetStatus(business_id);
  const minTier = budget.isOverLimit ? MODEL_TIERS.FREE : (business.ai_model_tier as 1 | 2 | 3 | 4 | undefined);

  const [persona, knowledge, faqs] = await Promise.all([
    getActivePersona(business_id),
    getActiveKnowledge(business_id),
    getFaqsByBusiness(business_id),
  ]);

  if (!persona || !knowledge) {
    return Response.json(
      { error: "This business's AI assistant is still setting up. Try again in a few minutes." },
      { status: 503 }
    );
  }

  const systemPrompt = buildChatSystemPrompt({
    persona,
    knowledge,
    faqs,
    businessName: business.name,
    bookingUrl: (business.settings as Record<string, any>)?.booking_url,
  });

  const estimatedInput =
    estimateTokens(systemPrompt) +
    conversation_history.reduce((acc, m) => acc + estimateTokens(m.content), 0) +
    estimateTokens(sanitizedMessage) +
    200;

  const decision = await selectModel({
    estimatedInputTokens: estimatedInput,
    businessId: business_id,
    sessionId: session_id,
    forceMinTier: budget.shouldDowngrade ? MODEL_TIERS.FREE : minTier,
  });

  // === Using Official Providers ===
  const provider =
    decision.provider === 'anthropic'
      ? createAnthropic({ apiKey: process.env.ANTHROPIC_API_KEY! })
      : createOpenRouter({
          apiKey: process.env.OPENROUTER_API_KEY!,
          headers: {
            'HTTP-Referer': process.env.NEXT_PUBLIC_APP_URL ?? '',
            'X-OpenRouter-Title': 'AI Receptionist',
          },
        });

  const assistantMessageId = generateId();
  const startTime = Date.now();

  const messages: Array<{ role: 'user' | 'assistant'; content: string }> = [
    ...conversation_history,
    { role: 'user', content: sanitizedMessage },
  ];

  const result = streamText({
    model: provider(decision.modelId),
    system: systemPrompt,
    messages,
    maxTokens: 600,
    temperature: 0.7,
  });

  after(async () => {
    try {
      const usage = await result.usage;
      const latencyMs = Date.now() - startTime;
      const costCents = calculateCostCents(
        usage?.promptTokens ?? estimatedInput,
        usage?.completionTokens ?? 100,
        decision.config
      );
      const fullText = await result.text;

      await Promise.all([
        upsertMessage({ id: message_id, sessionId: session_id, businessId: business_id, role: 'user', content: sanitizedMessage }),
        upsertMessage({
          id: assistantMessageId,
          sessionId: session_id,
          businessId: business_id,
          role: 'assistant',
          content: fullText,
          modelUsed: decision.modelId,
          inputTokens: usage?.promptTokens ?? estimatedInput,
          outputTokens: usage?.completionTokens ?? 100,
          costCents,
          latencyMs,
        }),
        logCost({
          businessId: business_id,
          model: decision.modelId,
          inputTokens: usage?.promptTokens ?? estimatedInput,
          outputTokens: usage?.completionTokens ?? 100,
          costCents,
        }),
      ]);

      await incrementMessageCount(session_id);
    } catch (err) {
      console.error('[chat] Post-stream storage error:', err);
    }
  });

  const suggestLeadCapture = session.message_count >= LEAD_TRIGGER_MESSAGE_COUNT - 1 && !session.converted;

  return result.toTextStreamResponse({
    headers: {
      'X-Session-Message-Count': String(session.message_count + 1),
      'X-Suggest-Lead-Capture': String(suggestLeadCapture),
      'X-Model-Used': decision.modelId,
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Expose-Headers': 'X-Session-Message-Count, X-Suggest-Lead-Capture, X-Model-Used',
    },
  });
}

export async function OPTIONS() {
  return new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}