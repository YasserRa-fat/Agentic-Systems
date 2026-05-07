'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { OnboardProgressEvent } from '@/types/ai'

export function useOnboardProgress(businessId: string | null) {
  const [events, setEvents] = useState<OnboardProgressEvent[]>([])
  const [lastEvent, setLastEvent] = useState<OnboardProgressEvent | null>(null)

  useEffect(() => {
    if (!businessId) return

    const supabase = createClient()
    const channel = supabase
      .channel(`onboard:${businessId}`)
      .on(
        'broadcast',
        { event: 'progress' },
        ({ payload }: { payload: OnboardProgressEvent }) => {
          setEvents((prev) => [...prev, payload])
          setLastEvent(payload)
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [businessId])

  return { events, lastEvent }
}
