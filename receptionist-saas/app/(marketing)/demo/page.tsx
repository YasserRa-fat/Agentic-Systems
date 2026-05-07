'use client'

import { useState } from 'react'
import { Navigation } from '@/components/shared/Navigation'
import { Footer } from '@/components/shared/Footer'
import { ChatContainer } from '@/components/chat/ChatContainer'
import { NicheTag } from '@/components/marketing/NicheTag'

const DEMO_BUSINESSES = [
  {
    id: '00000000-0000-0000-0000-000000000001',
    slug: 'demo-dental',
    niche: 'dental',
    name: 'Bright Smile Dental',
    botName: 'Alex',
    welcomeMessage:
      "Hi there! I'm Alex, your virtual assistant at Bright Smile Dental. Whether you have questions about our services, want to know about insurance, or need to schedule — I'm here. What can I help you with today?",
  },
  {
    id: '00000000-0000-0000-0000-000000000002',
    slug: 'demo-medspa',
    niche: 'medspa',
    name: 'Glow Med Spa',
    botName: 'Luna',
    welcomeMessage:
      "Welcome to Glow Med Spa! I'm Luna, your virtual beauty consultant. Curious about Botox, laser treatments, or what's right for your skin? I'm here to help. What brings you in?",
  },
  {
    id: '00000000-0000-0000-0000-000000000003',
    slug: 'demo-legal',
    niche: 'legal',
    name: 'Rivera Law Group',
    botName: 'Jordan',
    welcomeMessage:
      "Welcome to Rivera Law Group. I'm Jordan, your intake assistant. We handle personal injury, family law, and estate planning. How can I direct your inquiry today?",
  },
]

export default function DemoPage() {
  const [activeIndex, setActiveIndex] = useState(0)
  const active = DEMO_BUSINESSES[activeIndex]

  return (
    <>
      <Navigation />
      <main className="flex-1 pt-16">
        <div className="mx-auto max-w-5xl px-4 py-12">
          <div className="text-center mb-10">
            <h1 className="text-3xl font-bold text-[var(--fg)] mb-3">
              Live demo — pick a business
            </h1>
            <p className="text-[var(--muted)] max-w-md mx-auto">
              Each bot runs on real AI with a unique knowledge base. These are actual demos, not scripted responses.
            </p>
          </div>

          {/* Niche selector */}
          <div className="flex justify-center gap-3 mb-8 flex-wrap">
            {DEMO_BUSINESSES.map((b, i) => (
              <button
                key={b.id}
                onClick={() => setActiveIndex(i)}
                className={`flex items-center gap-2 px-4 py-2 rounded-full border text-sm font-medium transition-all ${
                  activeIndex === i
                    ? 'border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--accent)]'
                    : 'border-[var(--card-border)] text-[var(--muted)] hover:border-[var(--accent)]/40 hover:text-[var(--fg)]'
                }`}
              >
                <NicheTag niche={b.niche} className="pointer-events-none" />
                <span className="hidden sm:inline">{b.name}</span>
              </button>
            ))}
          </div>

          {/* Chat widget */}
          <div className="mx-auto max-w-lg">
            <div className="rounded-[var(--radius-lg)] border border-[var(--card-border)] overflow-hidden shadow-xl"
              style={{ height: 560 }}>
              <div className="flex items-center gap-3 px-4 py-3 border-b border-[var(--card-border)] bg-[var(--card-bg)]">
                <div className="w-8 h-8 rounded-full bg-[var(--accent)] flex items-center justify-center text-white text-sm font-bold">
                  {active.botName.charAt(0)}
                </div>
                <div>
                  <p className="text-sm font-semibold text-[var(--fg)]">{active.botName}</p>
                  <p className="text-xs text-[var(--muted)]">{active.name}</p>
                </div>
                <div className="ml-auto flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  <span className="text-xs text-[var(--muted)]">Online</span>
                </div>
              </div>

              <ChatContainer
                key={active.id} // remount on niche change
                businessId={active.id}
                businessSlug={active.slug}
                botName={active.botName}
                welcomeMessage={active.welcomeMessage}
                className="h-[calc(100%-57px)]"
              />
            </div>

            <p className="text-xs text-center text-[var(--muted)] mt-4">
              This is a live AI — it actually knows about {active.name}.{' '}
              <a href="/onboard" className="text-[var(--accent)] hover:underline">
                Get one for your business →
              </a>
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
