'use client'

import { useEffect } from 'react'
import { ONBOARDING_STEPS } from '@/lib/constants'
import { useOnboarding } from '@/hooks/useOnboarding'
import { useOnboardProgress } from '@/hooks/useRealtime'
import { OnboardingProgress } from '@/components/onboarding/OnboardingProgress'
import { LinkInputStep } from '@/components/onboarding/LinkInputStep'
import { ExtractedPreviewForm } from '@/components/onboarding/ExtractedPreviewForm'
import { BusinessForm } from '@/components/onboarding/BusinessForm'
import { ServicesForm } from '@/components/onboarding/ServicesForm'
import { ToneSelector } from '@/components/onboarding/ToneSelector'
import { GeneratingState } from '@/components/onboarding/GeneratingState'
import { FAQEditor } from '@/components/onboarding/FAQEditor'
import { EmbedCode } from '@/components/onboarding/EmbedCode'
import { ChatContainer } from '@/components/chat/ChatContainer'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

export default function OnboardPage() {
  const {
    state,
    setStep,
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
  } = useOnboarding()

  const { lastEvent } = useOnboardProgress(
    state.step === ONBOARDING_STEPS.GENERATING ? state.businessId : null
  )

  // Advance from generating to preview when generation completes
  useEffect(() => {
    if (lastEvent?.step === 'complete') {
      // Small delay so the user sees the 100% complete state
      const t = setTimeout(() => advanceToPreview(), 1500)
      return () => clearTimeout(t)
    }
  }, [lastEvent, advanceToPreview])

  const stepTitles: Record<number, { title: string; subtitle: string }> = {
    [ONBOARDING_STEPS.LINK_INPUT]: {
      title: 'Get set up in 30 seconds',
      subtitle: 'Paste a link and we\'ll auto-fill your business details — no typing required.',
    },
    [ONBOARDING_STEPS.BASICS]: {
      title: state.showExtractedPreview ? 'Confirm your details' : 'Tell us about your business',
      subtitle: state.showExtractedPreview
        ? 'We filled in what we found. Make any corrections and add your email.'
        : 'This is how your AI will introduce itself to your visitors.',
    },
    [ONBOARDING_STEPS.SERVICES]: {
      title: 'Your services and hours',
      subtitle: 'Your AI will answer questions about exactly what you offer.',
    },
    [ONBOARDING_STEPS.TONE]: {
      title: 'Pick your AI\'s personality',
      subtitle: 'The tone should match how you already talk to clients.',
    },
    [ONBOARDING_STEPS.GENERATING]: {
      title: 'Building your AI receptionist',
      subtitle: 'We are reading your website and crafting a unique assistant for your business.',
    },
    [ONBOARDING_STEPS.PREVIEW]: {
      title: 'Meet your new receptionist',
      subtitle: 'Try it out. Ask about your services, hours, or pricing.',
    },
    [ONBOARDING_STEPS.COMPLETE]: {
      title: 'You\'re live!',
      subtitle: 'Copy the embed code and paste it anywhere on your website.',
    },
  }

  const current = stepTitles[state.step] ?? stepTitles[ONBOARDING_STEPS.BASICS]

  return (
    <div className="flex-1 flex flex-col px-4 py-8 md:py-12">
      <div className="mx-auto w-full max-w-2xl">
        {/* Progress indicator */}
        <div className="mb-8">
          <OnboardingProgress currentStep={state.step} />
        </div>

        {/* Step header */}
        {state.step !== ONBOARDING_STEPS.GENERATING && (
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-[var(--fg)] mb-2">{current.title}</h1>
            <p className="text-[var(--muted)]">{current.subtitle}</p>
          </div>
        )}

        {/* Global error (shown for non-extraction steps; extraction errors render inline) */}
        {state.error && state.step !== ONBOARDING_STEPS.GENERATING && state.step !== ONBOARDING_STEPS.LINK_INPUT && !state.showExtractedPreview && (
          <div className="mb-6 rounded-[var(--radius-sm)] border border-red-200 dark:border-red-900/40 bg-red-50 dark:bg-red-900/10 px-4 py-3">
            <p className="text-sm text-red-600 dark:text-red-400">{state.error}</p>
          </div>
        )}

        {/* ── Step 0: Link Input ─────────────────────────────────────────── */}
        {state.step === ONBOARDING_STEPS.LINK_INPUT && (
          <div className="rounded-[var(--radius-lg)] border border-[var(--card-border)] bg-[var(--card-bg)] p-6 md:p-8">
            <LinkInputStep
              onSubmit={submitLink}
              onSkip={skipLinkInput}
              state={state}
            />
          </div>
        )}

        {/* ── Step 1: Extracted Preview (pre-filled confirmation) ────────── */}
        {state.step === ONBOARDING_STEPS.BASICS && state.showExtractedPreview && state.extracted_profile && (
          <div className="rounded-[var(--radius-lg)] border border-[var(--card-border)] bg-[var(--card-bg)] p-6 md:p-8">
            <ExtractedPreviewForm
              profile={state.extracted_profile}
              onConfirm={confirmExtracted}
              onBack={() => setStep(ONBOARDING_STEPS.LINK_INPUT)}
              state={state}
            />
          </div>
        )}

        {/* ── Step 1: Manual Business Form ──────────────────────────────── */}
        {state.step === ONBOARDING_STEPS.BASICS && !state.showExtractedPreview && (
          <div className="rounded-[var(--radius-lg)] border border-[var(--card-border)] bg-[var(--card-bg)] p-6 md:p-8">
            <BusinessForm
              defaultValues={state.basics}
              onSubmit={submitBasics}
              isLoading={state.isSubmitting}
            />
          </div>
        )}

        {state.step === ONBOARDING_STEPS.SERVICES && (
          <div className="rounded-[var(--radius-lg)] border border-[var(--card-border)] bg-[var(--card-bg)] p-6 md:p-8">
            <ServicesForm
              defaultValues={state.services}
              onSubmit={submitServices}
              onBack={goBack}
              isLoading={state.isSubmitting}
            />
          </div>
        )}

        {state.step === ONBOARDING_STEPS.TONE && (
          <div className="rounded-[var(--radius-lg)] border border-[var(--card-border)] bg-[var(--card-bg)] p-6 md:p-8">
            <ToneSelector
              value={state.tone}
              onChange={setTone}
              onBack={goBack}
              onContinue={() => {
                if (state.tone) submitTone(state.tone)
              }}
            />
          </div>
        )}

        {state.step === ONBOARDING_STEPS.GENERATING && (
          <GeneratingState
            progress={lastEvent?.progress ?? 0}
            currentEvent={lastEvent}
            onRetry={retryGeneration}
          />
        )}

        {state.step === ONBOARDING_STEPS.PREVIEW && state.businessId && state.businessSlug && (
          <div className="space-y-8">
            {/* Live chat preview */}
            <div className="rounded-[var(--radius-lg)] border border-[var(--card-border)] overflow-hidden shadow-xl" style={{ height: 480 }}>
              <div className="flex items-center gap-3 px-4 py-3 border-b border-[var(--card-border)] bg-[var(--card-bg)]">
                <div className="w-8 h-8 rounded-full bg-[var(--accent)] flex items-center justify-center text-white text-sm font-bold">
                  AI
                </div>
                <div>
                  <p className="text-sm font-semibold text-[var(--fg)]">Your AI receptionist</p>
                  <p className="text-xs text-[var(--muted)]">{state.basics.name}</p>
                </div>
                <div className="ml-auto flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  <span className="text-xs text-[var(--muted)]">Live</span>
                </div>
              </div>
              <ChatContainer
                businessId={state.businessId}
                businessSlug={state.businessSlug}
                botName="Your AI"
                welcomeMessage={`Hi! I'm the AI receptionist for ${state.basics.name}. Try asking me anything about your services.`}
                className="h-[calc(100%-57px)]"
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                variant="outline"
                className="flex-1"
                onClick={retryGeneration}
              >
                Regenerate bot
              </Button>
              <Button className="flex-1" onClick={advanceToComplete}>
                Activate and get embed code →
              </Button>
            </div>
          </div>
        )}

        {state.step === ONBOARDING_STEPS.COMPLETE && state.businessSlug && (
          <div className="space-y-8">
            <div className="rounded-[var(--radius-lg)] border border-emerald-200 dark:border-emerald-800/40 bg-emerald-50 dark:bg-emerald-900/10 p-6 flex gap-4">
              <span className="text-2xl flex-shrink-0">✓</span>
              <div>
                <p className="font-semibold text-[var(--fg)]">
                  {state.basics.name} is now live
                </p>
                <p className="text-sm text-[var(--muted)] mt-1">
                  Check your inbox — we sent your embed code and setup guide to{' '}
                  <span className="text-[var(--fg)]">{state.basics.owner_email}</span>.
                </p>
              </div>
            </div>

            <div className="rounded-[var(--radius-lg)] border border-[var(--card-border)] bg-[var(--card-bg)] p-6 md:p-8 space-y-4">
              <h2 className="font-semibold text-[var(--fg)]">Embed on your website</h2>
              <EmbedCode slug={state.businessSlug} />
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <Button asChild variant="outline" className="flex-1">
                <Link href={`/chat/${state.businessSlug}`} target="_blank">
                  View live bot ↗
                </Link>
              </Button>
              <Button asChild className="flex-1">
                <Link href="/admin">Go to dashboard →</Link>
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
