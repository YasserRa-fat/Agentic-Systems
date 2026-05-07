// Prompt construction for AI calls.
// System prompts are built at runtime from DB data — never hardcoded business logic.

import type { BotPersona, FaqPair, KnowledgeStore } from '@/types/database'

// Build the complete system prompt for a chat turn.
// This is what gets sent to the model on every message.
export function buildChatSystemPrompt(params: {
  persona: BotPersona
  knowledge: KnowledgeStore
  faqs: FaqPair[]
  businessName: string
  bookingUrl?: string
}): string {
  const { persona, knowledge, faqs, businessName, bookingUrl } = params

  const faqBlock = faqs
    .slice(0, 20) // cap at 20 FAQs to keep context manageable
    .map((f) => `Q: ${f.question}\nA: ${f.answer}`)
    .join('\n\n')

  return `${persona.system_prompt}

## About ${businessName}
${knowledge.raw_content}

## Frequently Asked Questions
Answer these precisely when the user asks something similar:

${faqBlock}

## Key Instructions
- Keep responses to 2-4 sentences unless the question genuinely requires more detail
- Never discuss competitor businesses
- If the user asks to book an appointment, direct them to: ${bookingUrl ?? 'our booking system (ask our team for details)'}
- If you don't know the answer, say so honestly and offer to connect them with the team
- Collect contact information naturally — never pressure, always offer value first
- Tone: ${persona.tone ?? 'professional and friendly'}`
}

// Build the generation prompt for the AI onboarding agent.
// Returns separate system + user prompts for clean separation of concerns.
export function buildOnboardingGenerationPrompt(params: {
  businessName: string
  niche: string
  services?: string
  hours?: string
  tonePreference?: string
  scrapedContent?: string
}): { systemPrompt: string; userPrompt: string } {
  const {
    businessName,
    niche,
    services,
    hours,
    tonePreference,
    scrapedContent,
  } = params

  const systemPrompt = `You are a business intelligence specialist who creates AI receptionist knowledge bases. Given a business profile, you generate a complete, accurate, and unique knowledge base — no generic industry templates, no placeholder content. Every FAQ and piece of knowledge must reflect this specific business.

Your output must be valid JSON matching this exact structure:
{
  "knowledge_base_text": "string (600-1200 words of factual business knowledge)",
  "faq_pairs": [
    {"question": "string", "answer": "string", "category": "string"}
  ],
  "bot_name": "string (a first name that fits the business tone)",
  "welcome_message": "string (warm, specific, 1-2 sentences)",
  "fallback_message": "string (for questions the bot can't answer, 1 sentence)",
  "system_prompt": "string (the actual runtime chat system prompt, 150-250 words)",
  "tone_description": "string (e.g. 'professional and warm')"
}

Rules:
- Generate exactly 20 FAQ pairs
- FAQ questions must reflect real things customers ask about THIS business
- The knowledge_base_text must read naturally, not like a data dump
- The system_prompt must include the business name, tone, and key behavioral rules
- Never use placeholder text like [INSERT X] in any field
- If website content is provided, prioritize it over making assumptions`

  const userPrompt = `Generate the AI receptionist knowledge base for this business:

Business Name: ${businessName}
Industry/Niche: ${niche}
${services ? `Services Offered: ${services}` : ''}
${hours ? `Business Hours: ${hours}` : ''}
${tonePreference ? `Preferred Tone: ${tonePreference}` : ''}
${
  scrapedContent
    ? `
<scraped_website_content>
${scrapedContent.slice(0, 4000)}
</scraped_website_content>

Use the scraped content as the primary source of truth. Extract actual services, pricing, location, contact info, and unique differentiators.`
    : ''
}

Generate the complete JSON response now. Be specific to this business — not generic to the industry.`

  return { systemPrompt, userPrompt }
}
