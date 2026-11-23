import Link from 'next/link'

// The full course isn't on sale yet — storefront + waitlist model. This section
// points to the storefront to join the waitlist, and backwards into the free
// lessons. No price shown.
export default function LandingPrice() {
  return (
    <section className="bg-parchment/30 px-6 py-20">
      <div className="max-w-2xl mx-auto">
        <h2 className="font-serif text-2xl sm:text-3xl font-bold text-navy mb-8">The full course</h2>

        <div className="rounded-2xl border border-navy/10 bg-white px-6 py-5 flex items-center justify-between gap-4">
          <div>
            <p className="font-semibold text-navy">The complete 14-lesson system</p>
            <p className="text-sm text-ink-soft mt-0.5">The lessons, tools, templates, and the real 32/34 essay.</p>
          </div>
          <span className="text-[11px] font-bold uppercase tracking-wide text-navy/50 whitespace-nowrap">Opening soon</span>
        </div>

        <p className="text-sm text-ink-soft mt-4">
          Join the waitlist to be the first in when it opens.{' '}
          <Link href="/pricing" className="underline underline-offset-2 hover:text-navy">Join the waitlist →</Link>
        </p>

        <Link
          href="/course/module-1"
          className="inline-flex mt-8 text-[15px] font-semibold text-navy underline underline-offset-4 hover:opacity-80"
        >
          Read the free lessons first →
        </Link>
      </div>
    </section>
  )
}
