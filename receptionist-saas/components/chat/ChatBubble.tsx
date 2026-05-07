'use client'

import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import { StreamingText } from './StreamingText'
import type { ChatMessage } from '@/types/chat'

interface ChatBubbleProps {
  message: ChatMessage
  botName?: string
}

export function ChatBubble({ message, botName = 'AI' }: ChatBubbleProps) {
  const isUser = message.role === 'user'

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
      className={cn('flex gap-3', isUser ? 'flex-row-reverse' : 'flex-row')}
    >
      {/* Avatar */}
      {!isUser && (
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[var(--accent)] flex items-center justify-center text-white text-xs font-bold">
          {botName.charAt(0).toUpperCase()}
        </div>
      )}

      {/* Bubble */}
      <div
        className={cn(
          'max-w-[80%] rounded-[var(--radius)] px-4 py-3 text-sm leading-relaxed',
          isUser
            ? 'bg-[var(--accent)] text-white rounded-tr-sm'
            : 'bg-[var(--muted-bg)] text-[var(--fg)] rounded-tl-sm border border-[var(--card-border)]'
        )}
      >
        {message.isStreaming ? (
          <StreamingText
            text={message.content}
            isStreaming={true}
            speedMs={8}
          />
        ) : (
          <span className="whitespace-pre-wrap break-words chat-content">
            {message.content}
          </span>
        )}
      </div>
    </motion.div>
  )
}
