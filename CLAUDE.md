# The Extended Essay Academy — working notes for Claude

Next.js 15 App Router site. **Read this before touching the dashboard, the sidebar nav,
or any route.** Features have been accidentally orphaned during rebuilds (the Pathway
Finder and the Study Calendar both lost their only link when the dashboard was rebuilt
"course-first"). This file is the guardrail against that — keep it current.

## GOLDEN RULE — never orphan a route
Every user-facing route in the registry below must keep a **reachable link**. Before you
rebuild the dashboard, edit the sidebar nav (`app/dashboard/layout.jsx`), or delete a
component that links somewhere, check that each route here still has an entry point.
"The component/route still exists" is NOT enough — if nothing links to it, users can't
reach it and it's effectively gone. If a change would drop an entry point, re-add it
(usually to `NAV_TOOLS` in the sidebar) in the same change.

## Tools & routes registry
Sidebar nav is defined in `app/dashboard/layout.jsx` → `NAV_MAIN` / `NAV_TOOLS` / `NAV_MORE`.

| Tool / page | Route | Entry point | Access |
|---|---|---|---|
| Course lessons | `/course/[moduleId]` | Home card, landing, guide CTAs | Lessons 1–5 free; rest paid |
| Guides list | `/dashboard/modules` | Sidebar "Guides" | signed-in |
| Example EE (32/34) | `/dashboard/sample-ee` | Sidebar | paid |
| My Essay (editor) | `/dashboard/essay` | Sidebar | signed-in |
| EE Dump | `/dashboard/dump` + public `/dump` | Sidebar + guide CTAs | free preview (7 sources), then paid |
| EE Planner | `/dashboard/planner` + `/planner` | Sidebar (Free) | free (signed-in) |
| EE Pathway Finder | `/dashboard/tools` | Sidebar (Free) | free — **re-linked 2026-08, was orphaned** |
| Study Calendar | `/study-calendar` (iframes `public/tools/study-calendar.html`) | Sidebar (Free) | free (signed-in) — **re-linked 2026-08, was orphaned** |
| Templates & SOPs | `/dashboard/templates` | Sidebar | paid |
| IB Official EE Guide | `/dashboard/ib-guide` | Sidebar (Free) | free |
| Share w/ supervisor | `/dashboard/share` + public `/share/[token]` | Sidebar / "My Essay" | free tier |
| AI agent | `/dashboard/agent` | agent flows | premium (`tier==='premium'`) |
| Grade Scan | `/dashboard/scan` | (verify entry point before relying on it) | — |
| Onboarding | `/onboarding` | post-checkout / sign-up | skippable for free users |

Static tool HTML lives in `public/tools/` (`planner.html`, `ee-dump.html`, `study-calendar.html`) and is iframed by the routes above.

Dead/unused components (safe to ignore, not rendered): `HomeOffer.jsx`, `Testimonials.jsx`, `MissionMap.jsx`, `EvervaultCTA` links may be stale — do not treat as live entry points.

## Pricing — single tier
"The full course" — **$89 one-time, lifetime access** ("$89 for the first 50 students, then $99").
- Displayed price = `PRICING.course.price` in `src/config/paddle.js`.
- The amount **charged** comes from the Paddle price ID `NEXT_PUBLIC_PADDLE_BASIC_PRICE_ID` — it must equal the displayed price. **Never change the price ID in code to "fix" a mismatch; flag it** (Paddle prices are immutable — a new price means a new ID).
- The old $149 Premium Paddle price is kept for historical buyers; the site no longer references it.
- Free tier = EE Planner + Research Question Checker + first free lessons.
- The **AI guide** (Guide 12, `ai-module`) is **included** in the $89 course — it gates on `hasPaid` (`premium:false` in `courseCatalog.js`, 2026-08), like every other paid guide. No premium tier needed; existing paid buyers get it too.
- Still open: the **AI agent** (Supervisor Reply Drafter, `/api/ai-agent`) gives paid users a **3-use free trial** and only `tier==='premium'` gets unlimited. So $89 buyers currently get the trial, not unlimited (this caps API cost). Owner decision pending: lift the cap for $89 buyers, keep the trial, or trim it from the card.

## Deploy workflow
Work on branch `feat/dashboard-missions`. Gate every deploy on `npm run build` (must exit 0).
Then `git checkout main && git merge --ff-only feat/dashboard-missions && git push origin main`
(Vercel auto-deploys). Verify with `/usr/bin/curl` (plain `curl` fails inside loops/subshells).
Edge propagation lags ~1–2 min; a 404 on a just-pushed asset is usually lag — re-check.

## Deeper invariants
The full never-regress list (onboarding rules, dashboard tour, guide names, lessons-first
funnel, auth/Clerk flow, faceless brand) lives in Claude's `protected-features` memory.
This file is the operational quick-reference; that memory has the reasoning.

## Changelog (most recent first)
- **2026-12-01**: **SITE TAKEN OFFLINE — maintenance mode** (owner request, during the IB compliance work). `middleware.js` returns **HTTP 503** + a branded "temporarily unavailable" page for every page/API route. Deliberately **503, not 404**, so Google treats it as a temporary outage and does NOT deindex the site. **⚠️ TO BRING THE SITE BACK: set `MAINTENANCE_MODE = false` at the top of `middleware.js` and redeploy.** (Raw static files — `/_next`, direct `/tools/*.html`, images — aren't matched by middleware, so they remain directly reachable; all pages + API are down.)
- **2026-12-01**: **IB copyright/trademark compliance.** Added the IB disclaimer to the site footer ("developed independently from and not endorsed by the IBO; International Baccalaureate / Baccalauréat International / Bachillerato Internacional / IB are registered trademarks of the IBO"). Stripped the reproduced IB material from **module‑2** ("Crack the Markscheme"): removed the two IB‑document screenshots (`p2_0.png` = IB objectives, `p4_0.png` = IB research instructions; files deleted from `public/course/`) and paraphrased the verbatim IB objective/instruction wording into our own words, keeping the owner's analysis. Verified **no other IB‑document images** in the course. **Key principle:** naming criteria + mark totals + paraphrasing what they assess is factual/nominative (fine, and the norm) — so the "Criterion A/B/C…" references across the guides/modules were KEPT; only verbatim IB text and IB screenshots are removed. Don't reproduce IB verbatim rubric/objective text or screenshots.
- **2026-11-23**: **Storefront + waitlist pivot.** Paddle checkout removed from the UI — the webhook / verify-payment / `config/paddle.js` / `lib/paddle` plumbing is kept **dormant** for relaunch, existing buyers keep access, and **gating is unchanged** (free lessons open, paid lessons gated). `/pricing` is now a **storefront**: an "opening soon" showcase + a waitlist form (`WaitlistForm.jsx` → existing `submitEmail` → Supabase/Resend/MailerLite, `ee_waitlist_joined` flag). Nav **"Pricing" → "Store"** (URL stays `/pricing`). Every paywall/gate CTA now says "Join the waitlist" / "opening soon" — lesson `PaywallBanner`, `PostModuleGate`, `UpgradeGate`, EE Dump paywall, `DashboardModules` (×2), `DashboardSection`, `DashboardTemplates`, `SampleEEPage`, `EEToolsPage`, landing `LandingPrice`, and the `ee-formatting-guide` CTAs. Removed all user-facing "$89 / one-time / lifetime / money-back / Standard-Premium" copy and the Offer/price from the homepage Course JSON-LD + the `/pricing` Product schema. `Pricing.jsx` + `CheckoutButton.jsx` are now unused (dormant). **NOT done:** the drip emails in `app/api/subscribe/route.js` still mention "$89" — flagged for a follow-up.
- **2026-11-23**: **Landing simplified** — new minimal, centred hero ("Extended Essay" / "IB Diploma Programme" + one CTA, christosnikolaidis-style) replacing the "IB Extended Essay help" hero; formalized the copy across all landing sections (removed first-person/casual phrasing, e.g. "that's what I did", "Be honest", "Twenty minutes with me", "someone who sat it"); **removed the Calendly "Book a free call" section** entirely (deleted `LandingBookCall.jsx`, dropped it from `app/page.jsx`, cleared Calendly from the staged CSP). Founder quote left as-is (already formal). Open/not done: whether to pare back the dense sections below the hero to match the minimal style, and an optional hero background image.
- **2026-11-07**: **Homepage title/meta reworked** (`app/page.jsx`) — `<title>` + OG now "The one place for your IB Extended Essay" (was the list-y "Free Guides, Templates & a Real 32/34 Example"); description refreshed off "course/modules" to "everything in one place — free guides, templates, a real 32/34, and the tools to write your own." Kept "Extended Essay" spelled out (not "EE") for search. NB: Google's SERP title lags until it re-crawls — use Search Console "Request indexing" to speed it.
- **2026-11-03**: **Video embeds load instantly** — `VideoBlock` (`ContentBlocks.jsx`) now uses a click-to-load facade: the YouTube thumbnail (a small image from i.ytimg.com) paints immediately; the heavy player JS + cookies load only when the user clicks play (then `?autoplay=1`). Fixes the black-box lag. Shared block, so every `video` block (EE Dump walkthrough, title-page video, etc.) benefits.
- **2026-11-03**: **Paywall → direct purchase CTA.** Every paywall now opens Paddle checkout directly with a priced "Get the full course — $89 →" button instead of a vague "See plans" link. New shared `src/components/CheckoutButton.jsx` (extracted from `Pricing.jsx` — single source of truth; price id still from env, never hard-coded) wired into all four surfaces: the lesson `PaywallBanner` (CourseModulePage), `PostModuleGate`, `UpgradeGate` (also de-staled — dropped Standard/Premium, single tier), and the EE Dump limit paywall. Each keeps a secondary "See what's included" link to `/pricing`. Added a `checkout_start` PostHog event with a `source` so you can see which paywall converts.
- **2026-10-21**: **Content/title polish**: (1) trimmed `ee-word-count` to actually be about word count — removed the duplicated (and stale/contradictory: "double-spaced") formatting-rules, title-page, and checklist sections that overlapped `ee-formatting-guide`, now points there instead; (2) removed the word "Course" from title tags site-wide (home + OG → "Free Guides…"; `/courses`, `/pricing`, PricingPage → plain, utility-first); (3) ran a codespell pass over app+src — no real typos (flags were curly-apostrophe false positives + a PDF param). Guide titles in `GUIDE_META` deliberately left unchanged: already utility-first, brand suffix already gone, and ranking-page titles aren't churned to protect position.
- **2026-10-21**: **SEO fixes (SOP 6)**: (1) removed stale static `public/sitemap.xml` (dynamic `app/sitemap.js` is the served source); (2) added a **www → apex 301** in `next.config.js` (the www twin of ee-formatting-guide was indexed separately, splitting the site's biggest page, 9.2k impr); (3) rewrote the **`ee-word-count`** meta title/description in `GUIDE_META` for CTR (was 4,254 impr @ 0.09%). Still owner's content calls (not done): 5 "crawled–not indexed" guides + cannibalization clusters, and the Clerk-subdomain noindex (Clerk config).
- **2026-10-20**: **EE Pathway Finder** (`src/components/tools/EEPathwayFinder.jsx`) tightened against the IB's Figure 5: added **Literature and Performance** as a subject (selectable on the subject-focused pathway, excluded from interdisciplinary like ES&S) and fixed the exclusion-string mismatch so it actually filters; removed **World Studies** as a combinable subject (the interdisciplinary pathway is its successor). Tool was already based on Figure 5; this is fidelity polish.
- **2026-09-16**: **Landing page rewrite** — problem-first / help-vs-tutor narrative (`app/page.jsx` + new `src/components/landing/Landing{Problem,HoursLost,FreeVsPaid,VsTutor,BookCall,WrittenBy,StartFree}.jsx`). Interactive "hours you've lost" calculator (live-total inputs), a real comparison table, and a **Calendly** "book a free call" embed (`calendly.com/jia432h/30min`, loaded via next/script; Calendly added to the staged CSP). Kept the course list, founder quote, price, FAQ, and all JSON-LD; dropped the old "Why this exists" / "What this is" sections (now unused: `WhyThisExists.jsx`, `WhatThisIs.jsx`). Hero H1 → "IB Extended Essay help".
- **2026-09-11**: **MailerLite sync** wired into `/api/subscribe` (`src/lib/mailerlite.js`, `POST /subscribers` upsert on the connect.mailerlite.com JSON API). Additive alongside Resend (Resend still sends the welcome/transactional email); fail-soft and no-ops unless `MAILERLITE_API_KEY` is set. Optional `MAILERLITE_GROUP_ID` groups new subscribers. Both keys documented in `.env.example` — add them to `.env.local` + Vercel to activate.
- **2026-09-11**: Added the **founder quote** section to the landing page (`LandingFounderQuote.jsx`, between "What this is" and the price). Faceless — signed "The Founder".
- **2026-08-22**: Pricing card — labeled the $89 as **early-bird pricing** ("$89 for the first 50 students, then $99"); removed the green **FREE block** from `/pricing` (free tools still shown in the "What you get access to" section + hero).
- **2026-08-20**: Added **Google Analytics 4** (gtag.js, `G-F7K52Q1M15`) via `GoogleAnalytics.jsx` in the root layout — every page, once (alongside PostHog).
- **2026-08-20**: Dropped the "| The Extended Essay Academy" brand suffix from page titles (root `title.template` → `'%s'`; removed hardcoded suffixes on legal/auth pages).
- **2026-08-20**: **AI guide (Guide 12) now included** in the $89 course — gates on `hasPaid` (was `tier==='premium'`). Removed vestigial "Premium/Standard" lesson labels + paywall wording. AI agent still trial-capped for paid users (pending owner decision).
- **2026-08-20**: Paddle price confirmed **$89** by owner — displayed price matches the amount charged, checkout is consistent.
- **2026-08**: Re-linked **Study Calendar** in the sidebar (was orphaned by the course-first dashboard rebuild).
- **2026-08**: Added the `/pricing` **"What you get access to"** tools section — 4 groups (Plan it / Research it / Write it / Work with your supervisor), one WebP screenshot each (`public/pricing/`), lazy-loaded below the fold.
- **2026-08**: Course price **$79 → $89** sitewide (displayed copy only — Paddle price must match).
- **2026-08**: Pricing collapsed to a **single tier**; removed Standard/Premium split + all "yearly access" wording; "14-module" → "14-lesson".
- **2026-08**: Re-linked **EE Pathway Finder** in the sidebar (was orphaned).
- **2026-08**: Made `/dump` **public** (no-account EE Dump); guide articles reduced to one end-CTA.

> When you make a significant change, add a line here.
