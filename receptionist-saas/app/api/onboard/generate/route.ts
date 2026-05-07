import { createOpenRouter } from '@openrouter/ai-sdk-provider';
import { generateText } from 'ai';
import { after, NextRequest } from 'next/server';

import { buildOnboardingGenerationPrompt } from '@/lib/ai/prompts';
import { selectModel } from '@/lib/ai/router';
import { emptyScrapedContent, scrapeWebsite } from '@/lib/ai/scraper';
import { MODEL_TIERS } from '@/lib/constants';
import { getBusinessById, updateBusinessStatus } from '@/lib/db/queries/businesses';
import { bulkUpsertFaqs } from '@/lib/db/queries/faqs';
import { upsertKnowledge } from '@/lib/db/queries/knowledge';
import { upsertPersona } from '@/lib/db/queries/personas';
import { emitOnboardProgress } from '@/lib/supabase/realtime';
import { estimateTokens } from '@/lib/utils';
import { GenerateRequestSchema, GenerationOutputSchema } from '@/lib/validations/onboard';

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const parsed = GenerateRequestSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: parsed.error.flatten() }, { status: 422 });
  }

  const { business_id, force_regenerate } = parsed.data;

  const business = await getBusinessById(business_id);
  if (!business) {
    return Response.json({ error: 'Business not found' }, { status: 404 });
  }

  if (business.onboarding_status === 'generating' && !force_regenerate) {
    return Response.json(
      { status: 'already_running', channel: `onboard:${business_id}` },
      { status: 200 }
    );
  }

  await updateBusinessStatus(business_id, 'generating');

  after(async () => {
    await runGenerationPipeline(business_id);
  });

  return Response.json({
    status: 'started',
    channel: `onboard:${business_id}`,
  });
}

async function runGenerationPipeline(businessId: string): Promise<void> {
  const emit = (step: string, progress: number, extra?: object) =>
    emitOnboardProgress(businessId, { step, progress, ...extra });

  try {
    const business = await getBusinessById(businessId);
    if (!business) throw new Error('Business not found');

    let scrapedContent = emptyScrapedContent();
    if (business.website_url) {
      try {
        await emit('scraping', 10);
        scrapedContent = await scrapeWebsite(business.website_url);
      } catch (err) {
        console.warn(`[onboard] Website scrape failed for ${businessId}:`, err);
      }
    }

    await emit('generating', 25, { message: 'Building your knowledge base...' });

    const settings = business.settings as Record<string, any>;
    const { systemPrompt, userPrompt } = buildOnboardingGenerationPrompt({
      businessName: business.name,
      niche: business.niche,
      services: settings.services,
      hours: settings.hours,
      tonePreference: settings.tone,
      scrapedContent: scrapedContent.raw_text || undefined,
    });

    const promptTokenEstimate = estimateTokens(systemPrompt + userPrompt);

    const decision = await selectModel({
      estimatedInputTokens: promptTokenEstimate,
      businessId,
      forceMinTier: MODEL_TIERS.MID,
    });

    const openrouter = createOpenRouter({
      apiKey: process.env.OPENROUTER_API_KEY!,
      headers: {
        'HTTP-Referer': process.env.NEXT_PUBLIC_APP_URL ?? '',
        'X-OpenRouter-Title': 'AI Receptionist Onboarding',
      },
    });

    await emit('generating', 40, { message: 'Crafting your AI personality...' });

    const { text } = await generateText({
      model: openrouter(decision.modelId),
      system: systemPrompt,
      prompt: userPrompt,
      maxTokens: 4000,
      temperature: 0.8,
    });

    await emit('generating', 65, { message: 'Finalizing your FAQs...' });

    // Improved JSON extraction
    let parsed;
    try {
      const jsonMatch = text.match(/```(?:json)?\s*([\s\S]+?)\s*```/i) || text.match(/(\{[\s\S]*\})/);
      const rawJson = jsonMatch?.[1] ?? text;
      parsed = GenerationOutputSchema.parse(JSON.parse(rawJson));
    } catch (err) {
      throw new Error(`AI returned invalid JSON: ${err instanceof Error ? err.message : String(err)}`);
    }

    await emit('knowledge', 75);
    const knowledge = await upsertKnowledge({
      businessId,
      rawContent: parsed.knowledge_base_text,
      generatedBy: decision.modelId,
      metadata: {
        scraped_url: business.website_url,
        faq_count: parsed.faq_pairs.length,
      },
    });

    await emit('faqs', 85);
    await bulkUpsertFaqs(businessId, knowledge.version, parsed.faq_pairs);

    await emit('persona', 92);
    await upsertPersona({
      businessId,
      name: parsed.bot_name,
      welcomeMessage: parsed.welcome_message,
      fallbackMessage: parsed.fallback_message,
      systemPrompt: parsed.system_prompt,
      tone: parsed.tone_description,
      generatedBy: decision.modelId,
    });

    await updateBusinessStatus(businessId, 'active');
    await emit('complete', 100);
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : 'Generation failed';
    console.error(`[onboard] Generation failed for ${businessId}:`, err);

    try {
      await updateBusinessStatus(businessId, 'failed', {
        settings: { onboard_error: errorMessage },
      });
      await emitOnboardProgress(businessId, {
        step: 'error',
        progress: 0,
        error: 'Something went sideways during generation. Hit "Try Again" and we\'ll give it another shot.',
      });
    } catch (innerErr) {
      console.error('[onboard] Failed to update error status:', innerErr);
    }
  }
}