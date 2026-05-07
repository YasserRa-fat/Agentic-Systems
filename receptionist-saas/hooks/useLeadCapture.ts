'use client'

import { useState, useCallback } from 'react'
import { LEAD_TRIGGER_MESSAGE_COUNT } from '@/lib/constants'

interface UseLeadCaptureOptions {
  sessionId: string
  businessId: string
}

interface UseLeadCaptureReturn {
  shouldShow: boolean
  isConverted: boolean
  dismiss: () => void
  markConverted: () => void
  checkTrigger: (messageCount: number, externalSignal?: boolean) => void
}

export function useLeadCapture({
  sessionId,
  businessId,
}: UseLeadCaptureOptions): UseLeadCaptureReturn {
  const [shouldShow, setShouldShow] = useState(false)
  const [isDismissed, setIsDismissed] = useState(false)
  const [isConverted, setIsConverted] = useState(false)

  const checkTrigger = useCallback(
    (messageCount: number, externalSignal = false) => {
      if (isDismissed || isConverted) return
      if (messageCount >= LEAD_TRIGGER_MESSAGE_COUNT || externalSignal) {
        setShouldShow(true)
      }
    },
    [isDismissed, isConverted]
  )

  const dismiss = useCallback(() => {
    setIsDismissed(true)
    setShouldShow(false)
  }, [])

  const markConverted = useCallback(() => {
    setIsConverted(true)
    setShouldShow(false)
  }, [])

  return { shouldShow, isConverted, dismiss, markConverted, checkTrigger }
}
