'use client'

import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'

interface StreamingTextProps {
  text: string
  isStreaming?: boolean
  speedMs?: number // ms per character, default 12
  onComplete?: () => void
}

export function StreamingText({
  text,
  isStreaming = false,
  speedMs = 12,
  onComplete,
}: StreamingTextProps) {
  const [displayed, setDisplayed] = useState('')
  const prevTextRef = useRef('')
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    // When streaming ends (isStreaming becomes false), show full text immediately
    if (!isStreaming) {
      setDisplayed(text)
      onComplete?.()
      return
    }

    // Append new characters as they arrive
    if (text.length > prevTextRef.current.length) {
      const newChars = text.slice(prevTextRef.current.length)
      let i = 0

      const appendNext = () => {
        if (i < newChars.length) {
          setDisplayed((prev) => prev + newChars[i])
          i++
          timerRef.current = setTimeout(appendNext, speedMs)
        }
      }
      appendNext()
    }

    prevTextRef.current = text

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [text, isStreaming, speedMs, onComplete])

  return (
    <span className="whitespace-pre-wrap break-words">
      {displayed}
      {isStreaming && (
        <motion.span
          className="inline-block w-0.5 h-4 ml-0.5 bg-current align-middle"
          animate={{ opacity: [1, 0] }}
          transition={{ duration: 0.6, repeat: Infinity, ease: 'linear' }}
        />
      )}
    </span>
  )
}
