import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getBusinessBySlug } from '@/lib/db/queries/businesses'
import { getActivePersona } from '@/lib/db/queries/personas'
import { ChatContainer } from '@/components/chat/ChatContainer'

interface PageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const business = await getBusinessBySlug(slug)
  if (!business) return {}

  return {
    title: `Chat with ${business.name}`,
    description: `Ask ${business.name} anything — services, hours, pricing, appointments. Available 24/7.`,
  }
}

export default async function ChatPage({ params }: PageProps) {
  const { slug } = await params
  const business = await getBusinessBySlug(slug)

  if (!business || business.onboarding_status !== 'active') {
    notFound()
  }

  const persona = await getActivePersona(business.id)
  const botName = persona?.name ?? business.name
  const welcomeMessage =
    persona?.welcome_message ??
    `Hi! I'm the virtual assistant for ${business.name}. How can I help you today?`

  return (
    <div
      className="min-h-screen flex flex-col bg-[var(--bg)]"
      style={{ height: '100dvh' }}
    >
      {/* Header */}
      <header className="flex items-center gap-3 px-4 py-3 border-b border-[var(--card-border)] bg-[var(--card-bg)] flex-shrink-0">
        <div className="w-8 h-8 rounded-full bg-[var(--accent)] flex items-center justify-center text-white text-sm font-bold">
          {botName.charAt(0)}
        </div>
        <div>
          <p className="text-sm font-semibold text-[var(--fg)]">{botName}</p>
          <p className="text-xs text-[var(--muted)]">{business.name}</p>
        </div>
        <div className="ml-auto flex items-center gap-1">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          <span className="text-xs text-[var(--muted)]">Online</span>
        </div>
      </header>

      {/* Chat — fills remaining height */}
      <ChatContainer
        businessId={business.id}
        businessSlug={slug}
        botName={botName}
        welcomeMessage={welcomeMessage}
        className="flex-1"
      />
    </div>
  )
}
