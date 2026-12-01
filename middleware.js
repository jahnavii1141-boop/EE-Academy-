import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'

// ── Maintenance mode ──────────────────────────────────────────────────────────
// Site-wide takedown. Flip to `false` (and redeploy) to bring the site back.
// Returns HTTP 503 (Service Unavailable) for every request — deliberately NOT a
// 404: a site-wide 404 tells search engines the pages are permanently gone and
// they get deindexed; 503 + Retry-After signals a temporary outage, so rankings
// survive the downtime.
const MAINTENANCE_MODE = true

const MAINTENANCE_HTML = `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<meta name="robots" content="noindex"/>
<title>Temporarily unavailable</title>
<style>
  :root { color-scheme: dark; }
  html, body { margin: 0; height: 100%; }
  body { background: #252840; color: #F4F3E8; font-family: Georgia, 'Times New Roman', serif;
    display: flex; align-items: center; justify-content: center; text-align: center; padding: 24px; }
  .wrap { max-width: 520px; }
  h1 { font-size: 1.9rem; font-weight: 700; margin: 0 0 14px; letter-spacing: -0.01em; }
  p { font-size: 1rem; line-height: 1.7; color: #9BAAB8; margin: 0 0 10px; }
  a { color: #F4F3E8; }
</style></head>
<body><div class="wrap">
  <h1>The Extended Essay Academy</h1>
  <p>We&rsquo;re temporarily offline for maintenance. We&rsquo;ll be back shortly.</p>
  <p>For anything urgent, email <a href="mailto:hello@theextendedessay.com">hello@theextendedessay.com</a>.</p>
</div></body></html>`

const isProtectedRoute = createRouteMatcher([
  // /course/* and /dashboard/* are accessible without Clerk — free email gate is in dashboard layout
  // Paid content is stripped server-side in app/course/[moduleId]/page.jsx via resolveCourseAccess
  // NOTE: /dump is intentionally PUBLIC — DumpWorkspacePage runs a no-account
  // localStorage mode (first 7 sources free, then a paywall), so a reader who
  // arrives mid-research from a guide can use the tool without signing up. The
  // /api/dump route still guards itself server-side (401 without a userId).
  '/planner(.*)',
  '/study-calendar(.*)',
  '/onboarding(.*)',
  // NOTE: /share/* is intentionally PUBLIC — supervisors view it without an account.
  // The share token provides its own access control.
])

export default clerkMiddleware(async (auth, req) => {
  if (MAINTENANCE_MODE) {
    return new NextResponse(MAINTENANCE_HTML, {
      status: 503,
      headers: {
        'content-type': 'text/html; charset=utf-8',
        'Retry-After': '86400',
        'Cache-Control': 'no-store',
      },
    })
  }
  if (isProtectedRoute(req)) {
    await auth.protect()
  }
})

export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
  ],
}
