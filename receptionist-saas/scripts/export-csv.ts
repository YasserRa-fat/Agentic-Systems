/**
 * npx tsx scripts/export-csv.ts
 *
 * Exports all leads and conversations to zipped CSVs.
 * Reads DATABASE_URL from environment — run from the project root.
 */

import fs from 'fs'
import path from 'path'
import archiver from 'archiver'
import postgres from 'postgres'

const sql = postgres(process.env.DATABASE_URL!, {
  ssl: process.env.NODE_ENV === 'production' ? 'require' : false,
})

function toCsv(rows: Record<string, unknown>[]): string {
  if (!rows.length) return ''
  const headers = Object.keys(rows[0])
  const lines = [
    headers.join(','),
    ...rows.map((row) =>
      headers
        .map((h) => {
          const val = row[h]
          if (val === null || val === undefined) return ''
          const str = String(val).replace(/"/g, '""')
          return /[,"\n\r]/.test(str) ? `"${str}"` : str
        })
        .join(',')
    ),
  ]
  return lines.join('\n')
}

async function main() {
  const timestamp = new Date().toISOString().slice(0, 10)
  const outPath = path.join(process.cwd(), `exports_${timestamp}.zip`)
  const output = fs.createWriteStream(outPath)
  const archive = archiver('zip', { zlib: { level: 9 } })

  archive.pipe(output)

  // Export leads
  const leads = await sql`
    SELECT
      l.id, l.created_at, b.name AS business_name,
      l.name, l.email, l.phone, l.message, l.status, l.source
    FROM leads l
    JOIN businesses b ON b.id = l.business_id
    WHERE l.deleted_at IS NULL
    ORDER BY l.created_at DESC
  `
  archive.append(toCsv(leads as Record<string, unknown>[]), { name: 'leads.csv' })
  console.log(`Exported ${leads.length} leads`)

  // Export conversations summary
  const conversations = await sql`
    SELECT
      s.id AS session_id,
      b.name AS business_name,
      s.started_at, s.last_active_at,
      s.message_count, s.converted,
      COUNT(l.id) AS lead_count
    FROM sessions s
    JOIN businesses b ON b.id = s.business_id
    LEFT JOIN leads l ON l.session_id = s.id AND l.deleted_at IS NULL
    WHERE b.deleted_at IS NULL
    GROUP BY s.id, b.name
    ORDER BY s.started_at DESC
  `
  archive.append(toCsv(conversations as Record<string, unknown>[]), { name: 'conversations.csv' })
  console.log(`Exported ${conversations.length} conversations`)

  // Export cost summary
  const costs = await sql`
    SELECT
      b.name AS business_name,
      cl.month, cl.model,
      cl.total_input_tokens, cl.total_output_tokens, cl.total_cost_cents,
      ROUND(cl.total_cost_cents::numeric / 100, 4) AS total_cost_dollars
    FROM cost_log cl
    JOIN businesses b ON b.id = cl.business_id
    ORDER BY cl.month DESC, cl.total_cost_cents DESC
  `
  archive.append(toCsv(costs as Record<string, unknown>[]), { name: 'cost_summary.csv' })
  console.log(`Exported ${costs.length} cost rows`)

  await archive.finalize()
  await sql.end()

  console.log(`\nExport complete: ${outPath}`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
