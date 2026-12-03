# Bread of Hope: Implementation TODO

Working checklist derived from [`docs/REBUILD-PLAN.md`](docs/REBUILD-PLAN.md). Section numbers like §7 refer to sections in that plan.
Tick boxes as you go. Task IDs (e.g. `P2.3`) are stable, so you can reference them in commits and PRs.

**Ground rules (apply to every task)**

- **Read the Next.js docs first.** This is Next 16.5 with `cacheComponents` and `partialPrefetching` on, and the React Compiler. Before coding a feature, read the matching guide in `node_modules/next/dist/docs/`; each phase lists the relevant ones.
- **No Sanity until Phase 8.** All content lives in **typed local files** shaped like the future Sanity schema (§7). Components never import content directly; they call a **content accessor** (`src/lib/content/*`). In Phase 8, only the accessor bodies change, from local files to GROQ.
- **Placeholders for every image** until the client sends real assets. Every image goes through one **media registry**, keyed by slot ID. A missing asset renders a branded placeholder, so a later swap is a one-line change per image (see P0.6).
- **Modernize, don't clone.** Keep the brand (palette, Manrope/Inter, the "Hope Dealers" voice) but not the Paroti theme layout. Use the screenshots in `docs/audit/screenshots/` for **content and structure**, not as a visual spec.
- **Motion must be tasteful and accessible.** Every animation respects `prefers-reduced-motion`. Animate only `transform` and `opacity`. There's no autoplay without a pause control, and motion code stays inside small client islands so pages remain server-rendered.

---

## Decisions to make before / during Phase 0

- [ ] **D1. Design direction.** Moodboard of 3–5 modern nonprofit sites, then pick a direction (type scale, section rhythm, card style, how photography is used, how much motion). Create a desktop and mobile design for **Home + one inner page** before building pages.
- [x] **D2. UI primitives: decided: Base UI (`@base-ui/react`) used directly. No shadcn/ui, no Radix.** Base UI is unstyled and only provides behaviour and accessibility (focus management, keyboard, ARIA, scroll lock, positioning). Every visual is our own Tailwind, built from the Bread of Hope brand, so the site doesn't inherit shadcn's design defaults, theme variables or file conventions. We write thin wrappers in `src/components/ui/` for the few primitives we need. Animate open/close with Base UI's `data-starting-style` / `data-ending-style` attributes + CSS transitions, or with Motion via the `render` prop when a richer effect is wanted. Radix was rejected for its known quirks and slower upkeep (see the chat decision of 3 Dec 2026).
- [ ] **D3. Launch order:** launch on local content (editors ask a dev to make edits) and add Sanity after, **or** hold launch until Sanity (Phase 8) is done. *Placeholders can't go live either way, so real assets gate launch.*
- [ ] **D4. Hosting:** Vercel (recommended; preview deploys and easy env management) or other.
- [ ] **D5. Donations ledger:** Postgres (Neon / Supabase / Vercel Postgres) **(recommended)** or Stripe-only totals (§9.3).
- [ ] **D6. Email provider:** Resend (recommended) or Postmark. **Newsletter provider:** Mailchimp / Brevo / Kit (depends on where the current subscribers are).
- [ ] **D7. Client answers to §10.** Blocking items: canonical impact numbers, monthly giving, payment rails / "Bachs", admin access, which programmes and campaigns are current. Until these answers arrive, build with the **best available copy** and tag each uncertain value `TODO(client)` in the content files.

---

## Package plan (install per phase, not all up front)

Use Bun (`bun add`). At install time, **verify that each package supports React 19.3 / Next 16 / Tailwind 4** and pin exact versions.

| Package | Purpose | Phase |
|---|---|---|
| `motion` (`motion/react`) | Scroll reveals, stagger, counters, hover/tap, layout animations. Use `LazyMotion` + `m` + `domAnimation` to keep the bundle small, and `MotionConfig reducedMotion="user"` | P0 |
| React `<ViewTransition>` (built into React 19.3, no install) | Page and shared-element transitions (card ➜ detail hero). See `guides/view-transitions.md` | P0 / P3 |
| `lucide-react` | Icon set (replaces the theme icon font) | P0 |
| `clsx` + `tailwind-merge` | `cn()` helper | P0 |
| `class-variance-authority` | Typed component variants (Button, Badge, Section) | P0 |
| `@base-ui/react` (direct, unstyled; no shadcn, no `tw-animate-css`) | Behaviour and a11y for our own Navigation Menu, Drawer for the mobile nav (built on Dialog if the installed version has no dedicated Drawer), Dialog (video, QR), Accordion (FAQ, mobile sub-menus), Tabs, Tooltip, Popover. Styled entirely with our Tailwind tokens; uses the `render` prop for composition | P0 |
| `embla-carousel-react` (+ `embla-carousel-autoplay` optional) | Carousels: testimonials, programmes, campaigns, team | P0 |
| `yet-another-react-lightbox` | Gallery and programme-image lightbox | P2 |
| `@tailwindcss/typography` | Prose styling for legal pages, news articles and Portable Text later | P1 |
| `@next/third-parties` | Lazy YouTube and Google Maps embeds (`guides/third-party-libraries.md`) | P2 |
| `sonner` | Toasts (form success/error, copy-link) | P2 / P5 |
| `date-fns` + `@date-fns/tz` | Event dates, upcoming/past split, timezone formatting | P3 |
| `ics` | "Add to calendar" `.ics` route handler | P3 |
| `zod` | Validation for content types now, and later for forms and donations | P0 |
| `react-hook-form` + `@hookform/resolvers` | Client form UX on top of Server Actions | P5 |
| `resend` + `@react-email/components` | Transactional email and templates (form notifications, autoresponders, receipts) | P5 |
| `@marsidev/react-turnstile` | Cloudflare Turnstile bot protection | P5 |
| `@upstash/ratelimit` + `@upstash/redis` | Rate limiting forms and donation-session creation | P5 |
| `stripe` (server SDK) | Checkout Sessions, webhooks, Customer Portal. Hosted Checkout is a redirect, so `@stripe/stripe-js` is **not needed** | P7 |
| `drizzle-orm` + `drizzle-kit` + DB driver | Donations ledger | P7 |
| `qrcode` | Branded QR codes for campaign links (share dialog, print material, Studio panel) | P6 / P7 |
| `next-sanity`, `sanity`, `@sanity/image-url`, `@sanity/vision`, TypeGen | CMS (deferred) | P8 |
| Dev: `prettier` + `prettier-plugin-tailwindcss`, `@playwright/test` + `@axe-core/playwright` | Formatting, e2e, a11y and redirect tests. **No unit-test runner**: quality gates are ESLint, `tsc --noEmit`, `next build` and Playwright | P0 |
| Optional: `lenis` | Smooth scrolling. **Default: skip.** It interferes with native scroll and accessibility; add only if D1 calls for it, and disable it for reduced motion | — |

Not needed: GSAP, react-countup (motion handles counters), Slider Revolution-style hero sliders, jQuery.

---

## Phase 0: Foundations (no visible pages yet)

Read first: `getting-started/project-structure.md`, `server-and-client-components.md`, `caching.md`, `api-reference/directives/use-cache.md`, `functions/cacheTag.md`, `getting-started/fonts.md`, `getting-started/images.md`, `guides/view-transitions.md`, `guides/environment-variables.md`.

### P0.1 Tooling
- [ ] Prettier + the Tailwind plugin; ESLint stays on `eslint-config-next`
- [ ] Playwright setup; CI (GitHub Actions) runs `eslint`, `tsc --noEmit`, `next build` and Playwright on PRs
- [ ] `.env.example` (empty for now; grows with P5/P7/P8)
- [ ] Hosting project with preview deploys (D4)
- [ ] Decide git hygiene for `docs/audit/screenshots*` (24 MB): commit, Git LFS or gitignore

### P0.2 Folder structure
- [ ] `src/app/(site)/…` routes; `src/components/{ui,layout,sections,media,motion}`; `src/content/` (data); `src/lib/content/` (accessors); `src/lib/` (utils)
- [ ] `cn()` util, `formatCurrency` (Intl, USD), `formatDate` helpers

### P0.3 Design tokens (Tailwind 4 `@theme` in `globals.css`)
- [ ] Brand colours from §2: red `#E93624`, teal `#138999`, deep teal `#144047`, amber `#F0AB24`, yellow `#F5E822`, ink `#000A0C`, surfaces `#F1F6F7` / `#DDE8EA`, accent purple `~#9355E8`
- [ ] **Accessible text grey.** Replace `#768385` (3.9:1) with a darker tone that is ≥ 4.5:1 on white and on `#F1F6F7`. Check that every text/background pair passes AA, including white on red and white on teal
- [ ] Type scale (fluid `clamp()`), spacing, radii, shadows, motion durations and easings as tokens
- [ ] Fonts via `next/font/google`: Manrope (display), Inter (body), with `display: swap` and subsetting

### P0.4 Motion system (`src/components/motion/`)
- [ ] `MotionProvider` (client): `LazyMotion features={domAnimation}` + `MotionConfig reducedMotion="user"`
- [ ] Primitives: `Reveal` (fade/slide on enter, once), `Stagger` (children), `CountUp` (stats, animates when in view, final value rendered server-side for SEO and no-JS), `Marquee` (ticker and partner logos; pauses on hover and for reduced motion), `Parallax` (subtle, optional)
- [ ] Page transitions with React `<ViewTransition>` (cross-fade by default; card ➜ detail morph in P3)
- [ ] Rule: none of these change layout before hydration (no CLS); test with JS disabled

### P0.5 Content layer (Sanity-ready, but local)
- [ ] `src/content/types.ts`: TS types + zod schemas that mirror §7 exactly (`siteSettings`, `impactStats`, page singletons, `programme`, `programmeCategory`, `focusArea`, `campaign`, `post`, `event`, `person`, `testimonial`, `partner`, `galleryAlbum`, `job`, `redirect`, `legalPage`). Include `slug`, `seo` and image fields as **media slot references**
- [ ] One data file per type (`src/content/programmes.ts`, …), validated by zod at build time
- [ ] Rich text stored in a **Portable Text–compatible shape** (blocks/spans) so the P8 migration is a copy, not a rewrite. A small renderer component handles it now; `@portabletext/react` can replace it in P8
- [ ] Accessors (`src/lib/content/*.ts`): async functions such as `getProgrammes()` and `getProgramme(slug)`, using `"use cache"` + `cacheTag('programme')`, so the P8 swap keeps the same caching and revalidation model
- [ ] Seed content from `docs/audit/pages/*.json`, applying §5.1 fixes: one testimonial per quote, one person per name, **one value per stat**, and no Lorem or placeholder excerpts. Mark unresolved values `TODO(client)`
- [ ] `bun run content:check`: fails when there's Lorem, `example.com`, missing alt text or past-dated "active" campaigns, and lists every `TODO(client)`

### P0.6 Placeholder and media system
- [ ] `src/content/media.ts`: the **media registry**. Each slot is `{ id, alt, aspect, focal?, src: null | path, credit?, notes }`, e.g. `home.hero.1`, `programme.hopetour.hero`, `person.vivian-elebiyo-okojie`, `partner.step-in-doctors.logo`
- [ ] `<MediaImage slot="…" />`: renders `next/image` when `src` exists, otherwise `<Placeholder>`. Same box size either way, so swapping assets causes no layout shift
- [ ] `<Placeholder>`: brand-tinted gradient/pattern, fixed aspect ratio, subtle icon, and **in dev only** a label showing the slot ID + recommended pixel size. Ships tasteful (no label) in previews
- [ ] Variants: people ➜ initials avatar; partner logos ➜ wordmark text tile; video ➜ poster placeholder with play button (the YouTube IDs are already known, so video embeds can be real)
- [ ] `bun run assets:list` generates **`docs/ASSETS-NEEDED.md`** from the registry: slot, page, aspect, min size, alt, status. This is the request list for the client
- [ ] When assets arrive: drop them into `public/images/<slot-path>`, set `src`, add `credit`, strip EXIF/GPS (safeguarding, §11), and confirm consent for photos of children (§10 Q7)

### P0.7 Core components (`src/components/ui`, `layout`, `sections`)
- [ ] Button (primary red, secondary teal, ghost, the "heart" Donate variant), Link styles
- [ ] Container, Section (with tone variants: light, deep teal, ink, accent), SectionHeading (eyebrow + title pattern, e.g. "We are Hope Dealers / What we do")
- [ ] Card (programme, campaign, post, event, person), Badge, Stat, ProgressBar (animated fill, accessible `role="progressbar"`)
- [ ] Carousel (Embla; keyboard + buttons + dots; no autoplay by default)
- [ ] VideoModal (YouTube nocookie via `@next/third-parties`), Lightbox wrapper
- [ ] PageHero (modern take on the current teal inner-page banner) + Breadcrumb
- [ ] Ticker/Marquee section (the programme "Word / SUBTITLE" ticker)
- [ ] `/dev/components` kitchen-sink route (noindex, dev only) to review everything in isolation
- [ ] **Done when:** the kitchen sink renders all components in light and dark section tones, at 360 and 1440 widths, keyboard-navigable and with reduced motion respected

---

## Phase 1: Global shell + trivial pages ●○○○○

Read first: `getting-started/layouts-and-pages.md`, `linking-and-navigating.md`, `file-conventions/not-found.md`, `guides/redirecting.md`, `config/next-config-js/redirects.md`, `getting-started/proxy.md`, `getting-started/metadata-and-og-images.md`.

- [ ] **P1.1 Header.** Utility bar (email, socials; phone on mobile), main nav using the §6 IA (About ▾, Our Work ▾, Get Involved ▾, News, Contact), persistent Donate button. Sticky with a shrink/blur-on-scroll effect. Keyboard-navigable dropdowns (NavigationMenu). Data from `siteSettings.mainNav`
- [ ] **P1.2 Mobile nav.** Base UI drawer with a focus trap, accordion sub-menus and a Donate CTA. Ref: `docs/audit/screenshots-mobile/home.jpg`
- [ ] **P1.3 Footer.** Link columns, contact, socials, newsletter strip (UI only; wired up in P5), the **correct "501(c)(3)" text** + EIN 88-0791190 + SCUML line, and an automatic copyright year. Ref: bottom of `screenshots/home.jpg`
- [ ] **P1.4 404 page.** Branded, links to Programs, Donate and Home. Ref: `screenshots/this-page-does-not-exist.jpg`
- [ ] **P1.5 Legal pages:** `/privacy`, `/terms`, `/donation-policy` from `legalPage` content. Use placeholder legal copy marked **DRAFT, not for launch** until the client or a lawyer supplies it (§10 Q12)
- [ ] **P1.6 Redirect engine.** `src/content/redirects.ts` holds every row of the §4.3 table, applied via `redirects()` in `next.config.ts`. 410s for WP internals, `gva_template` and demo pages go through `proxy.ts`, because `redirects()` can't return a 410. Add a Playwright test that loops over `docs/audit/sitemap-urls.txt` and asserts a 301 to the right target or a 410
- [ ] **P1.7 Root metadata defaults.** Title template, default description, default OG image (placeholder brand card via `ImageResponse`), favicon/app icons
- [ ] **Done when:** the shell is on every route, and there's zero CLS from header, fonts or nav

---

## Phase 2: Simple, mostly static pages ●●○○○

Read first: `guides/third-party-libraries.md` (YouTube + Maps), `guides/videos.md`, `guides/lazy-loading.md`.

Every page in P2–P4 must meet the **page Definition of Done** (bottom of this file).

- [ ] **P2.1 Contact** `/contact`. Ref: `screenshots/contact.jpg`. Contact cards (hello@, volunteer@, US and Nigerian phones, address), lazy Google Map (click-to-load facade), socials. Form UI is a **mailto fallback** until P5.
- [ ] **P2.2 Gallery** `/gallery`. Ref: `screenshots/gallery.jpg`. A grid of the 9 albums (placeholders, real titles and locations). Lightbox with keyboard and swipe. Masonry or bento layout with reveal-on-scroll. Optional `/gallery/[slug]` (§6).
- [ ] **P2.3 Careers** `/careers` + `/careers/[slug]`. Ref: `screenshots/careers.jpg`. 4 roles as cards (type badge, location), detail page, "Apply" as mailto until P5. Remove the stale "$3800 Breakfast and a Book" block. Roles are `TODO(client)` until confirmed open (§10 Q8).
- [ ] **P2.4 Impact** `/impact`. Ref: `screenshots/testimonials.jpg`, `screenshots/impact.jpg`. Animated stat counters from `impactStats` (one source), report download slot (hidden until a PDF exists), stories/testimonials carousel, 4 action tiles (Support / Pray / Volunteer / Donate).
- [ ] **P2.5 About** `/about` (+ `/about/team` if D1 splits it). Ref: `screenshots/about.jpg`. Mission and vision, story, YouTube video `sPGCIZIfapA`, stats, core values (fix "Nuturing"), leadership carousel, testimonials.
- [ ] **P2.6 Volunteer** `/get-involved/volunteer`. Ref: `screenshots/volunteers.jpg`. "Become a Hope Dealer" pitch, team/coordinator strip, testimonials, form placeholder (P5). Drop the theme leftover "Volunteer Run 100% / Partners 10%" bars.
- [ ] **P2.7 Partner** `/get-involved/partner`. Ref: the "ways to give" section of `screenshots/all-donations.jpg`. Partner types, product donations / point-of-sale round-up, partner logo marquee, form placeholder (P5).

---

## Phase 3: Collection templates (list + detail) ●●●○○

Read first: `api-reference/functions/generate-static-params.md`, `functions/generate-metadata.md`, `guides/view-transitions.md` (shared elements), `getting-started/route-handlers.md`.

- [ ] **P3.1 News** `/news` + `/news/[slug]`. Ref: `screenshots/blog.jpg` plus the 4 post screenshots. Index with category filter (`?category=`) and pagination. Article: rich text, share links, related posts, donate CTA. Migrate 4 posts with **rewritten excerpts**; old root slugs redirect (P1.6).
- [ ] **P3.2 Programmes** `/programs` + `/programs/[slug]`. Refs: `screenshots/initiatives-and-programs-2.jpg` and the 9 `screenshots/case__*.jpg`.
  - Animated filter grid (motion `layout` + `AnimatePresence`)
  - Detail page: hero, ticker marquee, image strip, info bar (Program / Impact / Region), problem/solution, mission / impact story / donate items, video, gallery, related campaigns, "more programmes" carousel
  - **Drop "LIVE PREVIEW"**
  - Card ➜ hero shared-element ViewTransition
  - InnovateX and the 3 hidden programmes are `TODO(client)` (§10 Q5)
- [ ] **P3.3 Events** `/events` + `/events/[slug]`. Refs: `screenshots/events.jpg`, `screenshots/event__*.jpg`.
  - Upcoming/past split at request time, timezone-aware (read `use-cache.md`: dynamic "now" vs the cache)
  - Detail page: date range, venue, Maps **link** (no API key), registration link
  - `/events/[slug]/ics` route handler
  - Fix the Lorem text and the `example.com` link in the TechXcite events
  - Empty state for "no upcoming events" with a newsletter CTA
- [ ] **P3.4 People.** Person card + team grid components reused on About, Volunteer and Impact; initials-avatar placeholders.
- [ ] **Done when:** adding an item to a local content file shows it on the list, the detail page and related sections, with no component changes.

---

## Phase 4: Home ●●●○○

Ref: `screenshots/home.jpg`, `screenshots-mobile/home.jpg`. Built last among the page phases because it aggregates P2–P3.

- [ ] **P4.1 Hero.** A bold statement ("Feeding the body, soul, and spirit."), one strong image slot (or a 3-image crossfade at most, with a pause control), primary Donate + secondary Discover CTAs. **No slider plugin.**
- [ ] **P4.2 Impact stats band** (CountUp from `impactStats`)
- [ ] **P4.3 "What we do":** 5 focus areas (Healthcare, Skills, Shelter, Food, Education) as a bento grid or carousel
- [ ] **P4.4 "Who we serve"** with the years-serving badge and 2 feature bullets
- [ ] **P4.5 Featured campaign + quick-donate block** (amount chips ➜ `/donate?campaign=…&amount=…` for now; real in P7)
- [ ] **P4.6 Urgent causes.** Active campaigns only; ended ones auto-hide
- [ ] **P4.7 Supporters** logo marquee
- [ ] **P4.8 Testimonials** carousel
- [ ] **P4.9 HopeFull promo block** (accent purple, video). Fix "launches in August" (`TODO(client)`)
- [ ] **P4.10 Programme carousel, latest 3 news, newsletter strip**
- [ ] **Done when:** mobile LCP < 2.5 s on throttled 4G, no hard-coded copy, no ended campaigns visible, and the motion budget is respected (≤ 1 entrance animation per section; nothing blocks reading)

---

## Phase 5: Forms + email ●●●○○ (can run in parallel with P3–P4)

Read first: `guides/forms.md`, `getting-started/mutating-data.md`, `guides/server-actions.md`, `guides/data-security.md`.

- [ ] **P5.1 Form infrastructure.** Server Actions + zod (shared schema client/server), react-hook-form for UX, honeypot + Turnstile, Upstash rate limit, `useActionState` pending/success/error states, sonner toasts, accessible errors (`aria-describedby`, focus the first error)
- [ ] **P5.2 Email.** Resend + React Email templates: staff notification + donor/visitor autoresponder, branded
- [ ] **P5.3 Contact form.** Topic routing (General / Donations / Partner / Volunteer / Hope Tour / Media) to configurable addresses
- [ ] **P5.4 Volunteer application.** Name, email, phone, country/state, interests, availability, source, consent
- [ ] **P5.5 Partner / product donation form**
- [ ] **P5.6 Job application.** Role prefilled, CV upload (size and type limits) or an external link if the client prefers
- [ ] **P5.7 Newsletter** signup to the chosen provider (D6); export existing subscribers from WP (**needs admin**)
- [ ] **P5.8 Persistence fallback.** Store submissions (DB from D5, or the provider) so nothing depends on email alone
- [ ] **Done when:** every form delivers within 1 minute, spam is blocked, states are accessible, nothing fails silently, and e2e tests cover the happy and error paths

---

## Phase 6: Give hub + campaigns (read-only fundraising) ●●●●○

- [ ] **P6.1 `/give`.** Ref: `screenshots/all-donations.jpg`, `screenshots/donations-2.jpg`. 3 ways to give, offline/cheque/ACH instructions (from `givePage`; replaces the placeholder Offline text), active campaign grid, FAQ accordion
- [ ] **P6.2 `/campaigns/[slug]`.** Refs: `screenshots/donations__*.jpg`. Story, gallery (fix the broken overlap layout), goal + animated progress, share buttons, related campaigns, programme link. Clean slugs (`feed-a-child`, …) with 301s from old ones
- [ ] **P6.3 Progress data.** Accessor `getCampaignTotals()`, starting from `offlineRaisedAdjustment` plus an optional GiveWP opening balance (`TODO(client)`), with a seam for the P7 ledger
- [ ] **P6.4 Temporary Donate targets.** Link to the existing GiveWP forms (cutover option B, §9.6) so P1–P6 could launch without P7
- [ ] **P6.5** Campaign `status`/`endDate` logic: closed campaigns show a "This campaign has ended" state and suggest active ones
- [ ] **P6.6 GoFundMe-style UI (data stubbed until P7).** Campaign page shows raised / goal / %, donor count, days left, and a **recent donors** list ("Ada O. · $50 · 2 hours ago"; anonymous donors appear as "Anonymous"). Build against `getCampaignStats(slug)` with fixture data so the UI is done before the ledger exists
- [ ] **P6.7 Share block.** Copy-link button, WhatsApp, Facebook, X, email, plus a "Show QR code" dialog. Until P7 the QR code encodes the campaign page URL; after P7 it encodes the campaign's Stripe Payment Link (see P7.13)

---

## Phase 7: Donations ●●●●● (hardest; last)

Read first: `getting-started/route-handlers.md`, `guides/server-actions.md`, `guides/content-security-policy.md`, `guides/data-security.md`, `functions/revalidateTag.md`, `guides/how-revalidation-works.md`. Full spec: §9. Needs Stripe admin + legal copy (§10 Q3, Q4, Q12).

- [ ] **P7.1 Donate form** `/donate` + on campaign pages: One-time | Monthly toggle, amount chips + custom (min $5), designation, cover-fee option, anonymous, company, comment, terms link. Motion micro-interactions (chip select, total update)
- [ ] **P7.2 Session creation.** Server Action validates the amount and campaign against the content layer (never trusts the client), creates a Stripe Checkout Session (`payment` or `subscription` mode; card, Apple/Google Pay, ACH, Link) with metadata, rate limit + Turnstile
- [ ] **P7.3 Ledger.** Drizzle schema `donations(...)` (§9.3), migrations, idempotent upsert keyed by Stripe ID. Columns include `source` (`site_form` / `payment_link` / `offline` / `givewp_import`), `payment_link_id`, and the donor-wall fields `display_name` and `show_on_wall`. Also a `campaign_payment_links` table (§9.8)
- [ ] **P7.4 Webhook** `/api/webhooks/stripe`: raw body + signature verification; handles completed / async succeeded/failed (ACH) / `invoice.paid` / refunds / disputes / subscription updates; then `revalidateTag('campaign:<slug>')` and sends the receipt
- [ ] **P7.5 Thank-you and cancelled pages** `/donate/thank-you`, `/donate/cancelled`. These read data only and never mark anything as paid
- [ ] **P7.6 Receipts.** Tax-receipt email (EIN, "no goods or services" wording, `TODO(client)` legal text)
- [ ] **P7.7 Donor portal** `/donor`: email magic link ➜ Stripe Customer Portal
- [ ] **P7.8 Security.** CSP allowing only the Stripe domains needed, no Stripe.js sitewide, secrets server-only
- [ ] **P7.9 Payment test matrix** (§9.5): every case passes in test mode (including the Payment Link cases), including the Stripe CLI webhook replay and a renewal driven by a test clock
- [ ] **P7.10 (optional)** PayPal rail; **P7.11 (optional, Phase 7c)** NGN via Paystack/Flutterwave (§9.7)
- [ ] **P7.12 GiveWP migration** (needs admin): CSV export, confirm no live subscriptions, opening balances, same Stripe account with a new restricted key and webhook endpoint

**Per-campaign Payment Links (GoFundMe-style tracking; spec in §9.8)**

- [ ] **P7.13 Link sync.** `syncCampaignPaymentLinks()` makes Stripe match the campaign list, and is idempotent so running it twice changes nothing:
  - **Active campaign with no link:** create a Stripe Product + a "customer chooses amount" Price (min $5, preset amount from the campaign), then a Payment Link with `metadata.campaign_slug`, `payment_intent_data.metadata.campaign_slug`, `source=payment_link`, and a redirect to `/donate/thank-you?session_id={CHECKOUT_SESSION_ID}`
  - **Campaign closed, archived or past its `endDate`:** deactivate the link (`active: false`)
  - **Amount settings changed:** create a new link and deactivate the old one (history kept in `campaign_payment_links`)
  - **Title changed:** update the Product name
  - Before Sanity, it runs as `bun run stripe:sync-links` and in CI on deploy. From P8 it runs on campaign publish (P8.9)
- [ ] **P7.14 Payment Link checkout fields.** Collect the email; add Stripe custom fields "Name to show on the donor wall (leave blank to stay anonymous)" and an optional "In honour of". Billing address only if receipts need it
- [ ] **P7.15 Webhook attribution.** The existing `checkout.session.completed` handler attributes Payment Link gifts by `metadata.campaign_slug`, falling back to a `payment_link` ID ➜ campaign lookup. Payments with no campaign go to "Where most needed"
- [ ] **P7.16 Campaign stats from the ledger.** `getCampaignStats(slug)` = succeeded gifts − refunds + `offlineRaisedAdjustment` (+ opening balance), donor count, latest N wall entries. Cached with `cacheTag('campaign:<slug>')` and revalidated by the webhook. Replaces the P6.6 fixtures
- [ ] **P7.17 Staff access to links and QR codes.** Generate branded QR codes (PNG + SVG, via the `qrcode` package) for each active link. Before P8: the sync script prints a table (campaign ➜ link URL) and writes the QR files to a downloadable folder. From P8: shown in Studio (P8.10)
- [ ] **P7.18 Reporting.** CSV export per campaign (date, amount, source, donor or anonymous, refunded), for the treasurer

---

## Phase 8: Sanity integration (deferred, "later later") ●●●○○

Read first: `guides/draft-mode.md`, `guides/how-revalidation-works.md`, `functions/revalidateTag.md`. Load the `sanity-best-practices` and `sanity-migration` skills. The Sanity MCP needs authorizing via `/mcp`.

- [ ] **P8.1** Sanity project + datasets (`production`, `development`), Studio embedded at `/studio`, roles (Administrator, Editor)
- [ ] **P8.2** Schemas generated from `src/content/types.ts` (they already mirror §7); required alt text; validation rules (endDate ≥ startDate, etc.); Studio desk structure from §7
- [ ] **P8.3** Import script: local content files ➜ Sanity documents; media registry files ➜ Sanity assets (keep slot IDs as metadata)
- [ ] **P8.4** Swap accessor bodies to GROQ + TypeGen; keep the same function signatures and `cacheTag`s
- [ ] **P8.5** Webhook ➜ route handler ➜ `revalidateTag` on publish
- [ ] **P8.6** Draft Mode + Visual Editing / Presentation tool
- [ ] **P8.7** Redirects editable in Sanity (`redirect` docs ➜ build-time `redirects()` or `proxy.ts` lookup)
- [ ] **P8.8** Remove the local content files (or keep them as seed/fixtures for tests)
- [ ] **P8.9 Campaign publish ➜ Payment Link.** The Sanity webhook on `campaign` publish/unpublish/update calls `syncCampaignPaymentLinks()` for that campaign and writes `{ url, id, active, syncedAt }` back to a **read-only** `stripeLink` field on the document
- [ ] **P8.10 Studio "Donations" panel** on each campaign: link URL with a copy button, downloadable QR code, live raised / goal / donor count from the ledger, CSV export link, and a warning if the link is inactive
- [ ] **Done when:** an editor can add a programme, **create a campaign and immediately get a working donation link + QR code**, end a campaign (link switches off automatically), post news, update a stat and add a redirect, all with no deploy

---

## Phase 9: Assets, SEO, QA, launch ●●●○○

- [ ] **P9.1 Real assets.** Work through `docs/ASSETS-NEEDED.md` until zero placeholders remain (`content:check` fails the build on any placeholder in production)
- [ ] **P9.2 SEO.** `generateMetadata` on every route, OG images (`ImageResponse`), `sitemap.ts`, `robots.ts`, canonicals, and JSON-LD (NGO with EIN, Event, Article, BreadcrumbList, DonateAction; `guides/json-ld.md`). Search Console verification and sitemap submission
- [ ] **P9.3 Analytics.** Privacy-friendly analytics (`guides/analytics.md`) + donation funnel events
- [ ] **P9.4 QA.** Responsive 360/768/1024/1440, cross-browser (including Safari view transitions), WCAG 2.2 AA (axe in CI + manual keyboard/screen reader pass), reduced-motion pass, Lighthouse budgets, broken-link crawl, redirect test, form tests, payment matrix
- [ ] **P9.5 Launch.** Low-TTL DNS cutover; WP read-only on a subdomain for 30–60 days; GiveWP gateways **disabled** at cutover
- [ ] **P9.6 Handover.** Editor guide, payments runbook, recorded training (once Sanity is in)

---

## Page Definition of Done (P1–P7)

- [ ] Matches the approved design direction (D1) at 360 / 768 / 1024 / 1440
- [ ] All copy comes from the content layer; no strings hard-coded in components (UI labels excepted)
- [ ] All images go through `<MediaImage slot>`; placeholders show no layout shift; every slot has alt text
- [ ] `generateMetadata` with a title and description
- [ ] Keyboard-navigable, visible focus, AA contrast, sensible landmarks/headings, reduced motion respected
- [ ] Server-rendered by default; client components only where interaction or motion needs them
- [ ] Lighthouse ≥ 95 on all four categories (mobile)
- [ ] No `TODO(client)` left on a page **at launch** (allowed during the build)

---

## Waiting on the client (track here)

- [ ] Canonical impact numbers + as-of dates (§5.1) — blocks the final copy for P2.4, P2.5, P4.2
- [ ] Monthly giving yes/no — blocks P7.1
- [ ] Donor wall: show names? show amounts? — blocks P6.6, P7.14
- [ ] Should the QR codes on printed material go to the Stripe Payment Link (fastest, one-time only) or to the campaign page (supports monthly)? — P6.7, P7.17
- [ ] Payment rails, what "Bachs" means, NGN — blocks P7.2, P7.10–11
- [ ] Admin access: WP, Stripe, PayPal, DNS — blocks P5.7, P7.12, P9.5
- [ ] Current programmes and campaigns + end dates — blocks P3.2, P6
- [ ] Team list, titles, photos — P2.5, P3.4
- [ ] Testimonial wording + consent; consent for children's photos — P2.4, P4.8, P9.1
- [ ] Careers roles still open? How to apply? — P2.3, P5.6
- [ ] Shop: drop? Taste of Hope: what is it? — P1.6 redirect targets
- [ ] Legal copy (privacy, terms, donation policy, receipt wording) — P1.5, P7.6
- [ ] Impact Report PDF(s) — P2.4
- [ ] **All photography, logos and partner logos** — P9.1 (`docs/ASSETS-NEEDED.md`)
