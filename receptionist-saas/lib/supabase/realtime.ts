import { createServiceClient } from './server'
import type { OnboardProgressEvent } from '@/types/ai'

// Server-side helper to broadcast onboarding progress events to the frontend.
// The frontend subscribes to the same channel via the browser client.
//
// We use Supabase Realtime broadcast instead of SSE because the onboarding
// pipeline runs in an `after()` callback — after the HTTP response is sent.
// SSE would require holding the connection open, which doesn't work here.

export async function emitOnboardProgress(
  businessId: string,
  event: OnboardProgressEvent
): Promise<void> {
  try {
    const supabase = createServiceClient()
    await supabase
      .channel(`onboard:${businessId}`)
      .send({
        type: 'broadcast',
        event: 'progress',
        payload: event,
      })
  } catch (err) {
    // Never let a failed emit abort the generation pipeline
    console.warn('[realtime] Failed to emit progress event:', err)
  }
}

export function getOnboardChannelName(businessId: string): string {
  return `onboard:${businessId}`
}
