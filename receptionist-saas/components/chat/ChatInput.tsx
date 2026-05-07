'use client'

import { useState, useRef, KeyboardEvent } from 'react'
import { motion } from 'framer-motion'
import { Send } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ChatInputProps {
  onSend: (message: string) => void
  disabled?: boolean
  placeholder?: string
}

export function ChatInput({
  onSend,
  disabled = false,
  placeholder = 'Type your message...',
}: ChatInputProps) {
  const [value, setValue] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const handleSubmit = () => {
    const trimmed = value.trim()
    if (!trimmed || disabled) return
    onSend(trimmed)
    setValue('')
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
    }
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  const handleInput = () => {
    const el = textareaRef.current
    if (el) {
      el.style.height = 'auto'
      el.style.height = `${Math.min(el.scrollHeight, 120)}px`
    }
  }

  return (
    <div className="flex items-end gap-2 p-3 border-t border-[var(--card-border)] bg-[var(--card-bg)]">
      <textarea
        ref={textareaRef}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
        onInput={handleInput}
        placeholder={placeholder}
        disabled={disabled}
        rows={1}
        aria-label="Message input"
        className={cn(
          'flex-1 resize-none rounded-[var(--radius-sm)] border border-[var(--card-border)] bg-[var(--muted-bg)] px-3 py-2 text-sm text-[var(--fg)] placeholder:text-[var(--muted)]',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]',
          'disabled:cursor-not-allowed disabled:opacity-50',
          'max-h-[120px] overflow-y-auto'
        )}
      />
      <motion.button
        whileTap={{ scale: 0.9 }}
        onClick={handleSubmit}
        disabled={disabled || !value.trim()}
        aria-label="Send message"
        className={cn(
          'flex-shrink-0 h-9 w-9 rounded-[var(--radius-sm)] flex items-center justify-center transition-colors',
          value.trim() && !disabled
            ? 'bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)]'
            : 'bg-[var(--muted-bg)] text-[var(--muted)] cursor-not-allowed'
        )}
      >
        <Send className="h-4 w-4" />
      </motion.button>
    </div>
  )
}
