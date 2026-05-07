import * as React from 'react'

interface OnboardCompleteEmailProps {
  businessName: string
  ownerName: string
  botName: string
  chatUrl: string
  dashboardUrl: string
  embedCode: string
}

export function OnboardCompleteEmail({
  businessName,
  ownerName,
  botName,
  chatUrl,
  dashboardUrl,
  embedCode,
}: OnboardCompleteEmailProps) {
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
              background: 'linear-gradient(135deg, #059669, #10B981)',
              padding: '28px 32px',
            }}
          >
            <p
              style={{
                color: '#a7f3d0',
                fontSize: 12,
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                margin: '0 0 8px',
              }}
            >
              Setup complete
            </p>
            <h1 style={{ color: '#ffffff', fontSize: 22, fontWeight: 700, margin: 0 }}>
              {botName} is live at {businessName} 🎉
            </h1>
          </div>

          {/* Body */}
          <div style={{ padding: '28px 32px' }}>
            <p style={{ color: '#71717a', fontSize: 14, margin: '0 0 16px' }}>
              Hi {ownerName},
            </p>
            <p style={{ color: '#71717a', fontSize: 14, margin: '0 0 24px', lineHeight: 1.6 }}>
              Your AI receptionist is up and running. It already knows your services, hours, and
              how to represent your business — built from your real information, not a generic
              script.
            </p>

            {/* What to do next */}
            <div style={{ marginBottom: 28 }}>
              <p
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  color: '#a1a1aa',
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                  margin: '0 0 12px',
                }}
              >
                Three things to do right now
              </p>

              {[
                {
                  num: '1',
                  text: `Talk to ${botName} — go to ${chatUrl.replace('https://', '')} and try asking about your services.`,
                },
                {
                  num: '2',
                  text: 'Paste the embed code below onto your website. Any page where visitors land works great.',
                },
                {
                  num: '3',
                  text: 'Share your chat link on social media or in your email signature as a quick booking shortcut.',
                },
              ].map(({ num, text }) => (
                <div key={num} style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
                  <div
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: '50%',
                      backgroundColor: '#4F46E5',
                      color: '#fff',
                      fontSize: 12,
                      fontWeight: 700,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {num}
                  </div>
                  <p style={{ color: '#3f3f46', fontSize: 14, margin: 0, lineHeight: 1.5 }}>
                    {text}
                  </p>
                </div>
              ))}
            </div>

            {/* Embed code */}
            <div
              style={{
                backgroundColor: '#0a0a0b',
                borderRadius: 8,
                padding: '16px 20px',
                marginBottom: 28,
              }}
            >
              <p
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  color: '#71717a',
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  margin: '0 0 8px',
                }}
              >
                Your embed code
              </p>
              <pre
                style={{
                  color: '#a1a1aa',
                  fontSize: 12,
                  margin: 0,
                  fontFamily: 'Menlo, Monaco, Consolas, monospace',
                  whiteSpace: 'pre-wrap',
                  wordBreak: 'break-all',
                  lineHeight: 1.6,
                }}
              >
                {embedCode}
              </pre>
            </div>

            {/* CTAs */}
            <div style={{ display: 'flex', gap: 12 }}>
              <a
                href={chatUrl}
                style={{
                  display: 'inline-block',
                  backgroundColor: '#4F46E5',
                  color: '#ffffff',
                  textDecoration: 'none',
                  fontWeight: 600,
                  fontSize: 14,
                  padding: '11px 20px',
                  borderRadius: 8,
                }}
              >
                Talk to your bot →
              </a>
              <a
                href={dashboardUrl}
                style={{
                  display: 'inline-block',
                  backgroundColor: '#f4f4f5',
                  color: '#3f3f46',
                  textDecoration: 'none',
                  fontWeight: 600,
                  fontSize: 14,
                  padding: '11px 20px',
                  borderRadius: 8,
                  border: '1px solid #e4e4e7',
                }}
              >
                Dashboard
              </a>
            </div>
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
              Questions? Reply to this email or reach us at support@receptionistai.com.
              We reply within a few hours.
            </p>
          </div>
        </div>
      </body>
    </html>
  )
}
