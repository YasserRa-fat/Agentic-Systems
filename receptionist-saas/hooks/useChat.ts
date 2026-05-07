'use client'

import { useState, useCallback, useRef } from 'react'
import { generateId } from '@/lib/utils'
import type { ChatMessage } from '@/types/chat'

interface UseChatOptions {
  businessId: string
  sessionId: string
  initialMessages?: ChatMessage[]
}

interface UseChatReturn {
  messages: ChatMessage[]
  isLoading: boolean
  error: string | null
  suggestLeadCapture: boolean
  sendMessage: (content: string) => Promise<void>
}

export function useChat({
  businessId,
  sessionId,
  initialMessages = [],
}: UseChatOptions): UseChatReturn {
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [suggestLeadCapture, setSuggestLeadCapture] = useState(false)
  const abortRef = useRef<AbortController | null>(null)

  const sendMessage = useCallback(
    async (content: string) => {
      if (isLoading) return

      const messageId = generateId()
      const assistantId = generateId()

      // Add user message immediately
      const userMessage: ChatMessage = {
        id: messageId,
        role: 'user',
        content,
        createdAt: new Date(),
      }

      setMessages((prev) => [...prev, userMessage])
      setIsLoading(true)
      setError(null)

      // Add a placeholder assistant message that will stream into
      const assistantPlaceholder: ChatMessage = {
        id: assistantId,
        role: 'assistant',
        content: '',
        isStreaming: true,
        createdAt: new Date(),
      }
      setMessages((prev) => [...prev, assistantPlaceholder])

      abortRef.current = new AbortController()

      try {
        const conversationHistory = messages.map((m) => ({
          role: m.role,
          content: m.content,
        }))

        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            session_id: sessionId,
            business_id: businessId,
            message: content,
            message_id: messageId,
            conversation_history: conversationHistory,
          }),
          signal: abortRef.current.signal,
        })

        if (!response.ok) {
          const errData = await response.json().catch(() => ({}))
          throw new Error(errData.error ?? `HTTP ${response.status}`)
        }

        // Check response headers for lead capture signal
        if (response.headers.get('X-Suggest-Lead-Capture') === 'true') {
          setSuggestLeadCapture(true)
        }

        // Read the text stream
        const reader = response.body?.getReader()
        if (!reader) throw new Error('No response body')

        const decoder = new TextDecoder()
        let accumulated = ''

        while (true) {
          const { done, value } = await reader.read()
          if (done) break

          accumulated += decoder.decode(value, { stream: true })

          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId
                ? { ...m, content: accumulated, isStreaming: true }
                : m
            )
          )
        }

        // Mark streaming as complete
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId ? { ...m, isStreaming: false } : m
          )
        )
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') return

        const errorMessage =
          err instanceof Error ? err.message : 'Something went wrong. Try again?'
        setError(errorMessage)

        // Replace placeholder with error message
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? {
                  ...m,
                  content: `Sorry, something went wrong. ${errorMessage}`,
                  isStreaming: false,
                }
              : m
          )
        )
      } finally {
        setIsLoading(false)
      }
    },
    [messages, businessId, sessionId, isLoading]
  )

  return { messages, isLoading, error, suggestLeadCapture, sendMessage }
}
