'use client'

import { useState, useSyncExternalStore } from 'react'
import { submitEmail, hasJoinedWaitlist } from '../config/email'

// Waitlist email capture. Reuses submitEmail (→ /api/subscribe → Supabase +
// Resend + MailerLite) and the ee_waitlist_joined localStorage flag, so a
// returning visitor sees the "you're on the list" state instead of the form.
// The persisted flag is read via useSyncExternalStore (SSR-safe: server renders
// the form, the client swaps to the done state after hydration) rather than a
// setState-in-effect, which React 19 flags.
const noopSubscribe = () => () => {}

export default function WaitlistForm({ source = 'waitlist', className = '' }) {
  const [email, setEmail] = useState('')
  const [justSubmitted, setJustSubmitted] = useState(false)
  const [error, setError] = useState('')

  const alreadyJoined = useSyncExternalStore(noopSubscribe, hasJoinedWaitlist, () => false)
  const done = justSubmitted || alreadyJoined

  function handleSubmit(e) {
    e.preventDefault()
    if (!email || !email.includes('@')) { setError('Please enter a valid email address.'); return }
    submitEmail(email, source, ['waitlist'])
    setJustSubmitted(true)
  }

  if (done) {
    return (
      <div className={`rounded-xl border border-navy/10 bg-white px-5 py-4 text-center ${className}`}>
        <p className="font-serif text-lg font-bold text-navy mb-0.5">You&rsquo;re on the list.</p>
        <p className="text-sm text-ink-soft">We&rsquo;ll email you the moment the full course opens.</p>
      </div>
    )
  }

  return (
    <div className={className}>
      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5">
        <input
          type="email"
          value={email}
          onChange={(e) => { setEmail(e.target.value); setError('') }}
          placeholder="your@email.com"
          aria-label="Email address"
          className="flex-1 bg-white text-navy text-sm rounded-xl px-4 py-3 border border-navy/15 focus:outline-none focus:ring-2 focus:ring-navy/20 placeholder-navy/30"
        />
        <button type="submit" className="btn-primary whitespace-nowrap">Join the waitlist</button>
      </form>
      {error && <p className="text-red-500 text-xs mt-2">{error}</p>}
      <p className="text-xs text-navy/40 mt-3">No spam — we&rsquo;ll only email you when the course opens.</p>
    </div>
  )
}
