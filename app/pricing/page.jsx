import PricingPage from '../../src/page-components/PricingPage'
import CaptureOnMount from '../../src/components/analytics/CaptureOnMount'

// Storefront + waitlist (2026-11). The course isn't on sale yet — no Offer/price
// schema (removed to avoid advertising a price/availability that no longer
// exists). Paddle checkout + webhook stay in the codebase but dormant.
export const metadata = {
  title: 'The full Extended Essay course — opening soon',
  description: 'The complete IB Extended Essay system — 14 lessons, essay editor, research tools, and templates, built from a real 32/34 essay. Join the waitlist for early access.',
  alternates: { canonical: 'https://theextendedessay.com/pricing' },
}

export default function Pricing() {
  return (
    <>
      <CaptureOnMount event="storefront_view" />
      <PricingPage />
    </>
  )
}
