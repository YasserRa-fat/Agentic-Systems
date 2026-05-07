'use client'

import { useState } from 'react'
import { ChevronDown, ChevronUp } from 'lucide-react'
import { cn } from '@/lib/utils'

interface FaqPair {
  question: string
  answer: string
  category: string
}

interface FAQEditorProps {
  faqs: FaqPair[]
}

export function FAQEditor({ faqs }: FAQEditorProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  if (!faqs.length) return null

  // Group by category
  const grouped = faqs.reduce<Record<string, FaqPair[]>>((acc, faq) => {
    const cat = faq.category || 'general'
    if (!acc[cat]) acc[cat] = []
    acc[cat].push(faq)
    return acc
  }, {})

  return (
    <div className="space-y-6">
      {Object.entries(grouped).map(([category, items]) => (
        <div key={category}>
          <p className="text-xs font-semibold text-[var(--muted)] uppercase tracking-wider mb-3 capitalize">
            {category.replace(/_/g, ' ')}
          </p>
          <div className="space-y-1.5">
            {items.map((faq, i) => {
              const globalIndex = faqs.indexOf(faq)
              const isOpen = openIndex === globalIndex
              return (
                <div
                  key={globalIndex}
                  className={cn(
                    'rounded-[var(--radius-sm)] border transition-colors',
                    isOpen
                      ? 'border-[var(--accent)]/30 bg-[var(--accent)]/3'
                      : 'border-[var(--card-border)] bg-[var(--card-bg)]'
                  )}
                >
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? null : globalIndex)}
                    className="w-full flex items-center justify-between gap-3 p-4 text-left"
                  >
                    <span className="text-sm font-medium text-[var(--fg)]">
                      {faq.question}
                    </span>
                    {isOpen ? (
                      <ChevronUp className="h-4 w-4 text-[var(--muted)] flex-shrink-0" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-[var(--muted)] flex-shrink-0" />
                    )}
                  </button>
                  {isOpen && (
                    <div className="px-4 pb-4">
                      <p className="text-sm text-[var(--muted)] leading-relaxed">
                        {faq.answer}
                      </p>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}
