'use client'

import { useEffect, useRef, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { ChatBubble } from './ChatBubble'
import { ChatInput } from './ChatInput'
import { TypingIndicator } from './TypingIndicator'
import { LeadCaptureCard } from './LeadCaptureCard'
import { useChat } from '@/hooks/useChat'
import { generateId } from '@/lib/utils'
import type { ChatMessage } from '@/types/chat'

interface ChatContainerProps {
  businessId: string
  businessSlug: string
  botName: string
  welcomeMessage: string
  className?: string
}

export function ChatContainer({
  businessId,
  businessSlug,
  botName,
  welcomeMessage,
  className,
}: ChatContainerProps) {
  const [sessionId] = useState(() => generateId())
  const [sessionReady, setSessionReady] = useState(false)
  const [leadCaptureDismissed, setLeadCaptureDismissed] = useState(false)
  const [leadCaptured, setLeadCaptured] = useState(false)

  // Visitor fingerprint — just use a UUID stored in sessionStorage for this session
  const visitorFingerprint =
    typeof window !== 'undefined'
      ? (() => {
          const key = `vf_${businessSlug}`
          let fp = sessionStorage.getItem(key)
          if (!fp) {
            fp = generateId()
            sessionStorage.setItem(key, fp)
          }
          return fp
        })()
      : undefined

  const initialMessages: ChatMessage[] = [
    {
      id: 'welcome',
      role: 'assistant',
      content: welcomeMessage,
      createdAt: new Date(),
    },
  ]

  const { messages, isLoading, error, suggestLeadCapture, sendMessage } = useChat({
    businessId,
    sessionId,
    initialMessages,
  })

  const bottomRef = useRef<HTMLDivElement>(null)

  // Create session on mount
  useEffect(() => {
    fetch('/api/sessions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        business_id: businessId,
        session_id: sessionId,
        visitor_fingerprint: visitorFingerprint,
      }),
    })
      .then(() => setSessionReady(true))
      .catch(() => setSessionReady(true)) // allow chat even if session creation fails
  }, [businessId, sessionId, visitorFingerprint])

  // Auto-scroll to latest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isLoading])

  const showLeadCapture =
    suggestLeadCapture &&
    !leadCaptureDismissed &&
    !leadCaptured &&
    messages.length > 3

  return (
    <div className={`flex flex-col h-full bg-[var(--bg)] ${className ?? ''}`}>
      {/* Messages */}
      <div
        className="flex-1 overflow-y-auto p-4 space-y-4"
        role="log"
        aria-label="Conversation"
        aria-live="polite"
      >
        {messages.map((message) => (
          <ChatBubble key={message.id} message={message} botName={botName} />
        ))}

        {isLoading && messages[messages.length - 1]?.role !== 'assistant' && (
          <div className="flex">
            <TypingIndicator />
          </div>
        )}

        {error && (
          <p className="text-xs text-red-500 text-center py-2">{error}</p>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Lead capture (non-blocking overlay above input) */}
      <AnimatePresence>
        {showLeadCapture && (
          <LeadCaptureCard
            businessId={businessId}
            sessionId={sessionId}
            onDismiss={() => setLeadCaptureDismissed(true)}
            onSuccess={() => setLeadCaptured(true)}
          />
        )}
      </AnimatePresence>

      {/* Input */}
      <ChatInput
        onSend={sendMessage}
        disabled={!sessionReady || isLoading}
        placeholder={sessionReady ? 'Type your message...' : 'Starting up...'}
      />
    </div>
  )
}
