import sql from '@/lib/db/client'
import type { BotPersona } from '@/types/database'

export async function getActivePersona(
  businessId: string
): Promise<BotPersona | null> {
  const rows = await sql<BotPersona[]>`
    SELECT * FROM bot_personas
    WHERE business_id = ${businessId}
      AND is_active = TRUE
    ORDER BY version DESC
    LIMIT 1
  `
  return rows[0] ?? null
}

export async function upsertPersona(data: {
  businessId: string
  name: string
  welcomeMessage: string
  fallbackMessage: string
  systemPrompt: string
  tone: string
  generatedBy?: string
}): Promise<BotPersona> {
  const current = await sql<Array<{ max_version: number }>>`
    SELECT COALESCE(MAX(version), 0) AS max_version
    FROM bot_personas
    WHERE business_id = ${data.businessId}
  `
  const newVersion = (current[0]?.max_version ?? 0) + 1

  await sql`
    UPDATE bot_personas
    SET is_active = FALSE
    WHERE business_id = ${data.businessId}
  `

  const rows = await sql<BotPersona[]>`
    INSERT INTO bot_personas (
      business_id, is_active, name, welcome_message,
      fallback_message, system_prompt, tone, version
    )
    VALUES (
      ${data.businessId},
      TRUE,
      ${data.name},
      ${data.welcomeMessage},
      ${data.fallbackMessage},
      ${data.systemPrompt},
      ${data.tone},
      ${newVersion}
    )
    RETURNING *
  `
  return rows[0]
}
