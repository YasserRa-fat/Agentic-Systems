'use client'

import { useState } from 'react'
import { ChevronDown, ChevronUp } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Message } from '@/types/database'

interface ConversationThread {
  session_id: string
  started_at: string | Date
  message_count: number
  messages: Message[]
}

interface ConversationViewerProps {
  threads: ConversationThread[]
}

export function ConversationViewer({ threads }: ConversationViewerProps) {
  const [openSessionId, setOpenSessionId] = useState<string | null>(null)

  if (!threads.length) {
    return (
      <div className="rounded-[var(--radius)] border border-dashed border-[var(--card-border)] p-8 text-center">
        <p className="text-[var(--muted)] text-sm">No conversations yet.</p>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      {threads.map((thread) => {
        const isOpen = openSessionId === thread.session_id
        const firstUserMessage = thread.messages.find((m) => m.role === 'user')

        return (
          <div
            key={thread.session_id}
            className={cn(
              'rounded-[var(--radius)] border transition-colors',
              isOpen
                ? 'border-[var(--accent)]/30 bg-[var(--card-bg)]'
                : 'border-[var(--card-border)] bg-[var(--card-bg)]'
            )}
          >
            <button
              type="button"
              onClick={() =>
                setOpenSessionId(isOpen ? null : thread.session_id)
              }
              className="w-full flex items-center justify-between gap-4 px-4 py-3.5 text-left"
            >
              <div className="min-w-0 flex-1">
                <p className="text-sm text-[var(--fg)] truncate">
                  {firstUserMessage?.content ?? 'Conversation'}
                </p>
                <p className="text-xs text-[var(--muted)] mt-0.5">
                  {thread.message_count} message{thread.message_count !== 1 ? 's' : ''} ·{' '}
                  {new Date(thread.started_at).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>
              {isOpen ? (
                <ChevronUp className="h-4 w-4 text-[var(--muted)] flex-shrink-0" />
              ) : (
                <ChevronDown className="h-4 w-4 text-[var(--muted)] flex-shrink-0" />
              )}
            </button>

            {isOpen && (
              <div className="border-t border-[var(--card-border)] px-4 py-3 space-y-3 max-h-80 overflow-y-auto">
                {thread.messages.map((message) => (
                  <div
                    key={message.id}
                    className={cn('flex', message.role === 'user' ? 'justify-end' : 'justify-start')}
                  >
                    <div
                      className={cn(
                        'max-w-[80%] rounded-[var(--radius-sm)] px-3 py-2 text-sm',
                        message.role === 'user'
                          ? 'bg-[var(--accent)] text-white'
                          : 'bg-[var(--muted-bg)] text-[var(--fg)]'
                      )}
                    >
                      <p className="leading-relaxed">{message.content}</p>
                      {message.model_used && (
                        <p className="text-[10px] opacity-60 mt-1">via {message.model_used}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
