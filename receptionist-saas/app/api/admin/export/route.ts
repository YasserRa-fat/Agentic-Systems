import { NextRequest } from 'next/server'
import { requireAdminAuth, AuthError } from '@/lib/supabase/auth-guard'
import sql from '@/lib/db/client'

// Stream a ZIP of CSV exports for all critical tables.
// Uses node:stream and the archiver package.
export async function GET(_request: NextRequest) {
  try {
    await requireAdminAuth()
  } catch (err) {
    if (err instanceof AuthError) return err.toResponse()
    throw err
  }

  // Dynamically import Node.js streams and archiver (server-only)
  const { default: archiver } = await import('archiver')
  const { PassThrough } = await import('node:stream')

  const [businesses, leads, messages, faqs] = await Promise.all([
    sql`SELECT id, slug, name, niche, owner_email, onboarding_status, created_at FROM businesses WHERE deleted_at IS NULL ORDER BY created_at DESC`,
    sql`SELECT id, business_id, name, email, phone, status, source, created_at FROM leads WHERE deleted_at IS NULL ORDER BY created_at DESC`,
    sql`SELECT id, session_id, business_id, role, LENGTH(content) AS content_length, model_used, cost_cents, created_at FROM messages ORDER BY created_at DESC LIMIT 10000`,
    sql`SELECT id, business_id, question, answer, category, hit_count, created_at FROM faq_pairs WHERE deleted_at IS NULL ORDER BY business_id, hit_count DESC`,
  ])

  function toCsv(rows: Record<string, unknown>[]): string {
    if (!rows.length) return ''
    const headers = Object.keys(rows[0])
    const csvRows = rows.map((row) =>
      headers
        .map((h) => {
          const val = row[h]
          if (val == null) return ''
          const str = String(val)
          return str.includes(',') || str.includes('"') || str.includes('\n')
            ? `"${str.replace(/"/g, '""')}"`
            : str
        })
        .join(',')
    )
    return [headers.join(','), ...csvRows].join('\n')
  }

  const pass = new PassThrough()
  const archive = archiver('zip', { zlib: { level: 6 } })
  archive.pipe(pass)

  const timestamp = new Date().toISOString().slice(0, 10)
  archive.append(toCsv(businesses as Record<string, unknown>[]), { name: `businesses_${timestamp}.csv` })
  archive.append(toCsv(leads as Record<string, unknown>[]), { name: `leads_${timestamp}.csv` })
  archive.append(toCsv(messages as Record<string, unknown>[]), { name: `messages_${timestamp}.csv` })
  archive.append(toCsv(faqs as Record<string, unknown>[]), { name: `faqs_${timestamp}.csv` })
  archive.finalize()

  // Convert Node.js stream to Web ReadableStream
  const readable = new ReadableStream({
    start(controller) {
      pass.on('data', (chunk: Buffer) => controller.enqueue(chunk))
      pass.on('end', () => controller.close())
      pass.on('error', (err: Error) => controller.error(err))
    },
  })

  return new Response(readable, {
    headers: {
      'Content-Type': 'application/zip',
      'Content-Disposition': `attachment; filename="receptionist-export-${timestamp}.zip"`,
    },
  })
}
