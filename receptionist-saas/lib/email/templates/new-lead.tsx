import * as React from 'react'

interface NewLeadEmailProps {
  businessName: string
  leadName?: string
  leadEmail?: string
  leadPhone?: string
  leadMessage?: string
  dashboardUrl: string
}

export function NewLeadEmail({
  businessName,
  leadName,
  leadEmail,
  leadPhone,
  leadMessage,
  dashboardUrl,
}: NewLeadEmailProps) {
  return (
    <html>
      <body
        style={{
          fontFamily: 'system-ui, -apple-system, sans-serif',
          backgroundColor: '#f4f4f5',
          margin: 0,
          padding: '40px 16px',
        }}
      >
        <div
          style={{
            maxWidth: 540,
            margin: '0 auto',
            backgroundColor: '#ffffff',
            borderRadius: 12,
            overflow: 'hidden',
            border: '1px solid #e4e4e7',
          }}
        >
          {/* Header */}
          <div
            style={{
              background: 'linear-gradient(135deg, #4F46E5, #7C3AED)',
              padding: '28px 32px',
            }}
          >
            <p
              style={{
                color: '#c7d2fe',
                fontSize: 12,
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                margin: '0 0 8px',
              }}
            >
              New lead
            </p>
            <h1 style={{ color: '#ffffff', fontSize: 22, fontWeight: 700, margin: 0 }}>
              Someone is ready to book
            </h1>
          </div>

          {/* Body */}
          <div style={{ padding: '28px 32px' }}>
            <p style={{ color: '#71717a', fontSize: 14, margin: '0 0 24px' }}>
              Your AI receptionist at <strong style={{ color: '#18181b' }}>{businessName}</strong> just
              captured a new lead. Here are their details:
            </p>

            <div
              style={{
                backgroundColor: '#fafaf9',
                borderRadius: 8,
                border: '1px solid #e4e4e7',
                padding: '16px 20px',
                marginBottom: 24,
              }}
            >
              {leadName && (
                <Row label="Name" value={leadName} />
              )}
              {leadEmail && (
                <Row label="Email" value={leadEmail} isLink={`mailto:${leadEmail}`} />
              )}
              {leadPhone && (
                <Row label="Phone" value={leadPhone} isLink={`tel:${leadPhone}`} />
              )}
              {leadMessage && (
                <Row label="What they asked about" value={leadMessage} />
              )}
            </div>

            <a
              href={dashboardUrl}
              style={{
                display: 'inline-block',
                backgroundColor: '#4F46E5',
                color: '#ffffff',
                textDecoration: 'none',
                fontWeight: 600,
                fontSize: 14,
                padding: '12px 24px',
                borderRadius: 8,
              }}
            >
              View lead in dashboard →
            </a>
          </div>

          {/* Footer */}
          <div
            style={{
              borderTop: '1px solid #e4e4e7',
              padding: '16px 32px',
              backgroundColor: '#fafaf9',
            }}
          >
            <p style={{ color: '#a1a1aa', fontSize: 12, margin: 0 }}>
              Sent by your AI receptionist at ReceptionistAI. To stop receiving these alerts, update
              your notification settings in the dashboard.
            </p>
          </div>
        </div>
      </body>
    </html>
  )
}

function Row({
  label,
  value,
  isLink,
}: {
  label: string
  value: string
  isLink?: string
}) {
  return (
    <div style={{ marginBottom: 10 }}>
      <span
        style={{
          fontSize: 11,
          fontWeight: 600,
          color: '#a1a1aa',
          textTransform: 'uppercase',
          letterSpacing: '0.06em',
          display: 'block',
          marginBottom: 2,
        }}
      >
        {label}
      </span>
      {isLink ? (
        <a href={isLink} style={{ color: '#4F46E5', fontSize: 14, textDecoration: 'none' }}>
          {value}
        </a>
      ) : (
        <span style={{ color: '#18181b', fontSize: 14 }}>{value}</span>
      )}
    </div>
  )
}
