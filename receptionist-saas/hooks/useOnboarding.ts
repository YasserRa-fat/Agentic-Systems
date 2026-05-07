'use client'

import { useState, useCallback } from 'react'

import { ONBOARDING_STEPS } from '@/lib/constants'
import type { BusinessBasicsInput, BusinessServicesInput, BusinessToneInput } from '@/lib/validations/business'
import type { ExtractedBusinessProfile } from '@/lib/ai/extractors'

export interface OnboardingState {
  step: number
  businessId: string | null
  businessSlug: string | null
  basics: Partial<BusinessBasicsInput>
  services: Partial<BusinessServicesInput>
  tone: BusinessToneInput['tone'] | null
  // Link extraction
  extracted_profile: ExtractedBusinessProfile | null
  link_url: string | null
  showExtractedPreview: boolean
  isSubmitting: boolean
  error: string | null
}

const initialState: OnboardingState = {
  step: ONBOARDING_STEPS.LINK_INPUT,
  businessId: null,
  businessSlug: null,
  basics: {},
  services: {},
  tone: null,
  extracted_profile: null,
  link_url: null,
  showExtractedPreview: false,
  isSubmitting: false,
  error: null,
}

export function useOnboarding() {
  const [state, setState] = useState<OnboardingState>(initialState)

  const setStep = useCallback((step: number) => {
    setState((s) => ({ ...s, step }))
  }, [])

  const setError = useCallback((error: string | null) => {
    setState((s) => ({ ...s, error, isSubmitting: false }))
  }, [])

  // ── Step 0: Link Input ────────────────────────────────────────────────────

  const submitLink = useCallback(async (url: string) => {
    setState((s) => ({ ...s, isSubmitting: true, error: null, link_url: url }))

    try {
      const res = await fetch('/api/onboard/extract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      })

      if (res.status === 429) {
        throw new Error('Too many requests. Please wait a moment and try again.')
      }

      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.error ?? 'Failed to extract business info')
      }

      const { profile } = await res.json()

      setState((s) => ({
        ...s,
        extracted_profile: profile,
        step: ONBOARDING_STEPS.BASICS,
        showExtractedPreview: true,
        isSubmitting: false,
      }))
    } catch (err) {
      setState((s) => ({
        ...s,
        isSubmitting: false,
        error: err instanceof Error ? err.message : 'Something went wrong',
      }))
    }
  }, [])

  const skipLinkInput = useCallback(() => {
    setState((s) => ({
      ...s,
      step: ONBOARDING_STEPS.BASICS,
      showExtractedPreview: false,
      extracted_profile: null,
      link_url: null,
      error: null,
    }))
  }, [])

  // Called when user confirms the pre-filled extraction data.
  // Creates the business (same as submitBasics) then jumps to TONE, skipping SERVICES.
  const confirmExtracted = useCallback(
    async (data: BusinessBasicsInput) => {
      setState((s) => ({ ...s, isSubmitting: true, error: null, basics: data }))

      try {
        const res = await fetch('/api/onboard/business', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: data.name,
            niche: data.niche,
            owner_email: data.owner_email,
            owner_name: data.owner_name,
            website_url: data.website_url || undefined,
          }),
        })

        if (!res.ok) {
          const err = await res.json().catch(() => ({}))
          throw new Error(err.error ?? 'Failed to save business info')
        }

        const { id, slug } = await res.json()

        // Store extraction metadata in settings for analytics
        if (state.extracted_profile) {
          await fetch('/api/onboard/business', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              business_id: id,
              settings: {
                extraction_source_platform: state.extracted_profile.source_platform,
                extraction_confidence: state.extracted_profile.confidence,
                extraction_url: state.link_url,
              },
            }),
          }).catch(() => {
            // Non-critical — don't fail the flow if metadata save fails
          })
        }

        setState((s) => ({
          ...s,
          businessId: id,
          businessSlug: slug,
          showExtractedPreview: false,
          // Skip SERVICES — jump directly to TONE
          step: ONBOARDING_STEPS.TONE,
          isSubmitting: false,
        }))
      } catch (err) {
        setState((s) => ({
          ...s,
          isSubmitting: false,
          error: err instanceof Error ? err.message : 'Something went wrong',
        }))
      }
    },
    [state.extracted_profile, state.link_url]
  )

  // ── Existing steps (unchanged) ─────────────────────────────────────────────

  const submitBasics = useCallback(async (data: BusinessBasicsInput) => {
    setState((s) => ({ ...s, isSubmitting: true, error: null, basics: data }))

    try {
      const res = await fetch('/api/onboard/business', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: data.name,
          niche: data.niche,
          owner_email: data.owner_email,
          owner_name: data.owner_name,
          website_url: data.website_url || undefined,
        }),
      })

      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.error ?? 'Failed to save business info')
      }

      const { id, slug } = await res.json()

      setState((s) => ({
        ...s,
        businessId: id,
        businessSlug: slug,
        step: ONBOARDING_STEPS.SERVICES,
        isSubmitting: false,
      }))
    } catch (err) {
      setState((s) => ({
        ...s,
        isSubmitting: false,
        error: err instanceof Error ? err.message : 'Something went wrong',
      }))
    }
  }, [])

  const submitServices = useCallback(
    async (data: BusinessServicesInput) => {
      setState((s) => ({ ...s, isSubmitting: true, error: null, services: data }))

      try {
        if (!state.businessId) throw new Error('No business ID')

        const res = await fetch(`/api/onboard/business`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            business_id: state.businessId,
            settings: {
              services: data.services,
              hours: data.hours,
              booking_url: data.booking_url,
            },
          }),
        })

        if (!res.ok) {
          const err = await res.json().catch(() => ({}))
          throw new Error(err.error ?? 'Failed to save services')
        }

        setState((s) => ({
          ...s,
          step: ONBOARDING_STEPS.TONE,
          isSubmitting: false,
        }))
      } catch (err) {
        setState((s) => ({
          ...s,
          isSubmitting: false,
          error: err instanceof Error ? err.message : 'Something went wrong',
        }))
      }
    },
    [state.businessId]
  )

  const submitTone = useCallback(
    async (tone: BusinessToneInput['tone']) => {
      setState((s) => ({ ...s, tone, isSubmitting: true, error: null }))

      try {
        if (!state.businessId) throw new Error('No business ID')

        // Kick off AI generation
        const res = await fetch('/api/onboard/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            business_id: state.businessId,
          }),
        })

        if (!res.ok) {
          const err = await res.json().catch(() => ({}))
          throw new Error(err.error ?? 'Failed to start generation')
        }

        setState((s) => ({
          ...s,
          step: ONBOARDING_STEPS.GENERATING,
          isSubmitting: false,
        }))
      } catch (err) {
        setState((s) => ({
          ...s,
          isSubmitting: false,
          error: err instanceof Error ? err.message : 'Something went wrong',
        }))
      }
    },
    [state.businessId]
  )

  const advanceToPreview = useCallback(() => {
    setState((s) => ({ ...s, step: ONBOARDING_STEPS.PREVIEW }))
  }, [])

  const advanceToComplete = useCallback(() => {
    setState((s) => ({ ...s, step: ONBOARDING_STEPS.COMPLETE }))
  }, [])

  const setTone = useCallback((tone: BusinessToneInput['tone']) => {
    setState((s) => ({ ...s, tone }))
  }, [])

  const goBack = useCallback(() => {
    setState((s) => ({
      ...s,
      step: Math.max(ONBOARDING_STEPS.LINK_INPUT, s.step - 1),
      error: null,
    }))
  }, [])

  const retryGeneration = useCallback(async () => {
    setState((s) => ({ ...s, error: null }))
    if (!state.tone) return
    await submitTone(state.tone)
  }, [state.tone, submitTone])

  return {
    state,
    setStep,
    setError,
    setTone,
    goBack,
    submitBasics,
    submitServices,
    submitTone,
    submitLink,
    skipLinkInput,
    confirmExtracted,
    advanceToPreview,
    advanceToComplete,
    retryGeneration,
  }
}
