'use client'

import { useState } from 'react'
import Link from 'next/link'
import AnimateIn from '../components/ui/AnimateIn'
import PricingTools from '../components/PricingTools'
import WaitlistForm from '../components/WaitlistForm'

// Storefront + waitlist (2026-11). The full course is not on sale yet — Paddle
// checkout is removed from the UI (the webhook/entitlement plumbing is kept
// dormant for relaunch). This page showcases what's coming and collects a
// waitlist. Course access is unchanged: free lessons stay open, paid lessons
// stay gated, existing buyers keep access.

const INCLUDED = [
  '14-lesson Extended Essay curriculum',
  'The essay editor, with autosave',
  'The EE Dump research tool + MLA citation generator',
  'All templates and SOPs, downloadable',
  'The real 32/34 essay, marked line by line',
]

const FAQ_ITEMS = [
  {
    q: 'Can I start now, before it opens?',
    a: 'Yes — the first lessons are free to read, no account needed. Start at lesson 1 and go through them immediately.',
  },
  {
    q: 'What does joining the waitlist do?',
    a: 'You will be the first to hear when the full course opens, and waitlist members get early access before it is offered publicly.',
  },
  {
    q: 'When does it open?',
    a: 'It is in final preparation. Join the waitlist and we will email you a firm date as soon as it is set.',
  },
  {
    q: 'Is this up to date with the current IB syllabus?',
    a: 'Yes. The curriculum reflects the current IB Extended Essay guide and assessment criteria. The 32/34 essay analysed in Guide 13 was submitted in May 2025.',
  },
]

function FAQItem({ q, a }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="border-b border-navy/8 last:border-0">
      <button onClick={() => setOpen(o => !o)}
        className="w-full text-left py-4 flex items-center justify-between gap-4">
        <span className="text-sm font-semibold text-navy">{q}</span>
        <span className="text-navy/40 flex-shrink-0 text-lg leading-none">{open ? '−' : '+'}</span>
      </button>
      {open && <p className="text-sm text-ink-soft leading-relaxed pb-4">{a}</p>}
    </div>
  )
}

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-cream">

      {/* ── Hero: the product, opening soon ── */}
      <div className="max-w-3xl mx-auto px-6 pt-16 pb-8 text-center">
        <AnimateIn>
          <span className="inline-flex items-center bg-parchment text-navy text-xs font-bold px-3 py-1 rounded-full mb-5 tracking-wide uppercase">
            Opening soon
          </span>
          <h1 className="font-serif text-4xl lg:text-5xl font-bold text-navy mb-4">
            The full Extended Essay course
          </h1>
          <p className="text-lg text-ink-soft max-w-xl mx-auto mb-8">
            The complete system — research question to final draft, built from a real 32/34 essay.
            Join the waitlist to be the first in when it opens.
          </p>
          <div className="max-w-md mx-auto">
            <WaitlistForm source="storefront-hero" />
          </div>
        </AnimateIn>
      </div>

      {/* ── What's inside (product tour) ── */}
      <PricingTools />

      {/* ── What the course includes ── */}
      <div className="max-w-2xl mx-auto px-6 pt-8 pb-4">
        <AnimateIn>
          <div className="rounded-2xl border border-navy/10 bg-white px-6 py-7">
            <h2 className="font-serif text-2xl font-bold text-navy mb-5">What the full course includes</h2>
            <ul className="space-y-3">
              {INCLUDED.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-navy/90">
                  <svg className="w-4 h-4 flex-shrink-0 mt-0.5" viewBox="0 0 16 16" fill="none">
                    <circle cx="8" cy="8" r="8" fill="#2E3250" fillOpacity="0.08" />
                    <path d="M5 8l2 2 4-4" stroke="#2E3250" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  {item}
                </li>
              ))}
            </ul>
            <div className="mt-6 pt-6 border-t border-navy/8">
              <WaitlistForm source="storefront-card" />
            </div>
          </div>
          <p className="text-center text-sm text-ink-soft mt-6">
            Prefer to start now?{' '}
            <Link href="/course/module-1" className="text-navy font-medium underline underline-offset-2">
              The first lessons are free →
            </Link>
          </p>
        </AnimateIn>
      </div>

      {/* ── FAQ ── */}
      <div className="max-w-2xl mx-auto px-6 pb-20 pt-8">
        <AnimateIn>
          <h2 className="font-serif text-2xl font-bold text-navy mb-6">Common questions</h2>
          <div className="rounded-2xl border border-navy/10 bg-white/60 px-6">
            {FAQ_ITEMS.map((item, i) => (
              <FAQItem key={i} q={item.q} a={item.a} />
            ))}
          </div>
        </AnimateIn>
      </div>
    </div>
  )
}
