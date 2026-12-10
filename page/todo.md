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
| ~~`@tailwindcss/typography`~~ | Not needed: `<RichText>` styles rich text with our tokens | — |
| `simple-icons` | Social brand icons (lucide dropped brand logos) | P1 |
| ~~`@next/third-parties`~~ | Not needed: keyless click-to-load map and our own VideoModal | — |
| `sonner` | Toasts (form success/error, copy-link) | P5 |
| ~~`date-fns` + `@date-fns/tz`~~ | Not used: `TZDate` reads the clock during prerender; `Intl` does the job | — |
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

**Status (3 Dec 2026): done**, except hosting (D4) and the design direction (D1). Components are a first pass to refine once D1 is agreed.

### P0.1 Tooling
- [x] Prettier + the Tailwind plugin (Markdown excluded so the docs keep their hand formatting); ESLint stays on `eslint-config-next`
- [x] Playwright (`e2e/`, desktop 1440 + Pixel 7, axe accessibility checks); CI workflow `.github/workflows/ci.yml` runs lint → `typecheck` → `format:check` → `content:check` → build + Playwright. *It hasn't run yet because the repo has no GitHub remote.*
- [x] `.env.example` (`NEXT_PUBLIC_SITE_URL`, `SHOW_DEV_ROUTES`; later phases listed)
- [ ] Hosting project with preview deploys (D4)
- [x] `docs/audit/screenshots*`: committed
- Scripts: `typecheck` (`next typegen && tsc --noEmit`), `format`, `format:check`, `content:check`, `assets:list`, `test:e2e`, `check` (lint + types + content + build)

### P0.2 Folder structure
- [x] `src/components/{ui,layout,sections,media,motion,cards}`, `src/content/` (schema, data, media sources), `src/lib/content/` (accessors), `src/lib/` (utils, motion, site). The `(site)` route group is created in P1 with the header and footer.
- [x] `cn()` (tailwind-merge aware of our type tokens), `formatCurrency`, `formatNumber`, `formatDate` (no timezone drift), `initials`

### P0.3 Design tokens (Tailwind 4 `@theme` in `globals.css`)
- [x] Brand colours. **The default Tailwind palette is switched off**, so only brand colours can be used
- [x] Accessible variants:
  - `red-strong` #D02B1A: white text 5.2:1
  - `teal-strong` #0E6F7C: 5.9:1
  - `muted` #55656A, replacing #768385: 6.1:1
  - `violet-strong` #7A3BD1: 6.2:1
  - The originals stay for decoration and large text
- [x] Fluid type scale (`text-display`, `text-h1`–`h3`, `text-lead`, `text-eyebrow`), radii, shadows, easings, the `container-site` utility (16px gutter on mobile)
- [x] Manrope + Inter via `next/font/google`

### P0.4 Motion system (`src/components/motion/`)
- [x] `MotionProvider`: `LazyMotion` (strict, `m.*` only) + `MotionConfig reducedMotion="user"`
- [x] `Reveal`, `Stagger`/`StaggerItem`, `CountUp` (server-rendered final value + screen-reader copy), `Marquee` (CSS; pauses on hover/focus; **pause button** for WCAG 2.2.2), `Parallax`
- [x] `PageTransition` (React `<ViewTransition>`, `.page-fade`); wrap content in each `page.tsx`
- [x] Visible without JS (`<noscript>` rule for `[data-reveal]`), checked by a Playwright no-JS test. Never wrap the LCP element in `Reveal`

### P0.5 Content layer (Sanity-ready, but local)
- [x] `src/content/schema.ts`: zod schemas mirroring §7 for all document types + `siteSettings`/`impactStats`. **Page singletons** (homePage, aboutPage, …) are defined and seeded **in each page's phase**, alongside that page
- [x] `src/content/data/*.ts`: one file per type; `src/content/index.ts` validates everything when it's imported (bad content fails the build)
- [x] Rich text in Portable Text shape via the builder in `src/content/rich.ts`; rendered by `<RichText>`
- [x] Accessors `src/lib/content/{site,programmes,campaigns,stories,people,events,misc}.ts` using `"use cache"` + `cacheLife` + `cacheTag` (tags listed in its README)
- [x] Seeded: 9 programmes, 7 campaigns, 4 posts, 5 events, 11 people, 14 testimonials, 6 partners, 9 gallery albums, 4 jobs, 3 draft legal pages, 10 stats, 5 focus areas, site settings. §5.1 conflicts resolved to one value each, all marked `unconfirmed` with the alternatives noted
- [x] `bun run content:check`:
  - **errors:** Lorem, `example.com`, WordPress URLs, empty alt text, expired "active" campaigns, broken references, duplicate slugs
  - **warnings:** client TODOs, unconfirmed stats, draft legal pages, placeholder count
  - `CONTENT_STRICT=1` turns warnings into errors for the launch gate
  - Currently 0 errors and 128 warnings
- Schema follow-ups noted by the seeding pass, to decide in the relevant phase:
  - campaign `categories` are free text while programmes use category slugs (P6)
  - `job.employmentType` is single-value, so "remote + internship" can't be expressed (P2.3)
  - YouTube start times aren't stored (P3.2)
  - InnovateX has empty required fields (P3.2)

### P0.6 Placeholder and media system
- [x] **Refined from the plan:** each image is a `MediaRef` `{ slot, alt, aspect, kind, minWidth, brief? }` stored **with its content**, the way Sanity stores alt text with the image. The file list is separate: `src/content/media-sources.ts` (slot ➜ src/size/credit/consent)
- [x] `<MediaImage media={…}>`: `next/image` when the slot has a file, otherwise `<Placeholder>`; same box either way (no CLS)
- [x] `<Placeholder>`: brand-tinted gradient + dot texture + icon. In dev only, it shows a label with the slot id, aspect and minimum width. Decorative images (empty alt) get a quiet dark tone and no icon
- [x] Variants: person ➜ initials, logo ➜ wordmark, video ➜ play poster
- [x] `bun run assets:list` ➜ `docs/ASSETS-NEEDED.md` (currently 0 of 92 slots supplied)
- [x] **Old-site photos imported (4 Dec 2026):**
  - `scripts/import-legacy-images.mjs` downloaded every photo from breadhopelife.org at full size, auto-rotated it and **stripped all metadata, including GPS** (verified 0 files with EXIF/XMP/IPTC)
  - output is `public/images/legacy/` (81 files, 18 MB) plus `src/content/media-sources.generated.ts`
  - each slot was mapped from its place on the live page (`docs/audit/legacy-image-mapping.json`)
  - **105 of 114 slots now have real photos** plus 7 programme video posters, and the real Bread of Hope logo (header; on a white badge in the footer, because the old site has no white version)
  - every file is tagged `origin`: live (68), picked (21), **stock (9)** or **confirm (6)**. `content:check` warns about stock/confirm; `ASSETS-NEEDED.md` shows the status per slot
- [x] **Client Google Drive archive imported (4 Dec 2026).** It's a backup of the old `wp-content/uploads` (2,350 files, 267 originals). From it:
  - the **white logo** (footer + share image), **favicon / app icons** generated from the real logo mark
  - the HopeFull logo and mark, and the Spherion partner logo (new partner, `TODO(client)`)
  - 14 real photos that fill gaps and replace stock or uncertain ones (Feed a Child, Hope Meal, Hope for Learning, Breakfast and a Book)
  - the 2022/23 donor brochure, used as the Impact report cover
  - Findings from the brochure are in `docs/client-docs/README.md`: founded 2022, 2022/23 figures, giving tiers, Venmo/PayPal
  - **113 of 115 slots filled**
- [ ] Still missing: Michael Okojie portrait, Greene County Libraries logo (not on the old site or in the Drive)
- [ ] Before launch: replace the 5 remaining stock photos (all HopeFull, Dayton); confirm the 3 flagged (Hamza/Favor portraits, Nutrition4Winners logo); confirm consent for identifiable children
- [x] **Performance pass (4 Dec 2026).** "The site feels slow" was mostly the **dev server**: `next dev` responds in 0.7–6 s per page versus 10–40 ms for the production build. Real production costs, found by profiling at 4× slower CPU, and fixed:
  - **Motion was bundled into every page** (the build tool packed it into the same shared file as the footer newsletter form). Scroll reveals now use CSS + **one** shared IntersectionObserver (`RevealObserver`); CountUp and ProgressBar no longer use an animation library; the filter grid uses a CSS fade. JS on every page dropped **866 KB → 718 KB**
  - removed expensive GPU effects: `backdrop-blur` on the sticky header and badges, `mix-blend-multiply` on the hero (the hidden slides are also now `invisible`), infinite `animate-ping` on video buttons, and `mask-image` on the marquees (replaced with static gradient overlays)
  - video dialogs and the mobile menu drawer **load their code only when opened**
  - result: Home janky scroll frames 14% → about 7%, painting −45%, layer work −50%; Home LCP 0.46 s (mobile 4G); 227 tests passing
  - Remaining cost is mostly React/Next start-up (~450 KB of framework code)

### P0.7 Core components (`src/components/ui`, `layout`, `sections`, `cards`)
- [x] Button (`primary`, `donate` with heart, `secondary`, `dark`, `outline`, `light`, `outline-light`, `ghost`, `link`; sm/md/lg/icon; renders a Link or button), Badge, Icon (curated lucide registry for content-driven icons)
- [x] Container, Section (tones: white, mist, pine, ink, red, violet, amber; sets `data-tone`), SectionHeading (eyebrow + title + intro + action), PageHero + Breadcrumb
- [x] Cards: Programme, Campaign (progress + donate), Post, Event, Person, Testimonial; Stat; ProgressBar (`role="progressbar"`, fills when visible)
- [x] Carousel (Embla via `useSyncExternalStore`; arrows, dots, ←/→ keys; no autoplay), Dialog + Accordion (Base UI, our styling), VideoModal (youtube-nocookie iframe, mounted only when opened), Ticker, RichText
- [ ] Lightbox wrapper: moved to P2.2, where its package is installed
- [x] `/dev/components` (noindex; 404 in production unless `SHOW_DEV_ROUTES=1`)
- [x] **Done when:** met. 14 Playwright tests pass on desktop + mobile: render, axe, WCAG 2.2 AA (no serious violations; it caught and fixed low contrast on past events and the ticker, and carousel dots below the 24px touch-target minimum), dialog focus return, accordion, carousel, and the no-JS reveal check. Stable across 5 repeated runs (70/70). Screenshots were reviewed at 1440 and 390

---

## Phase 1: Global shell + trivial pages ●○○○○

Read first: `getting-started/layouts-and-pages.md`, `linking-and-navigating.md`, `file-conventions/not-found.md`, `guides/redirecting.md`, `config/next-config-js/redirects.md`, `getting-started/proxy.md`, `getting-started/metadata-and-og-images.md`.

**Status (3 Dec 2026): done.**

- [x] **P1.1 Header**:
  - utility bar (address + email on desktop, phone on mobile, socials) that scrolls away
  - sticky main bar (the `banner` landmark) that compacts with a blurred background on scroll, using `useSyncExternalStore` (no layout shift)
  - Base UI NavigationMenu dropdowns with descriptions; arrow, Esc and Tab handled
  - active-section dot; `usePathname` sits inside Suspense so dynamic routes can't break the build under Cache Components
  - Donate always visible, including on phones
  - skip-to-content link
- [x] **P1.2 Mobile nav**: Base UI **Drawer** (swipe to close, focus trap, scroll lock, focus returns to the trigger), accordion sub-menus (the active section opens by default), Donate, email/phone and socials
- [x] **P1.3 Footer**:
  - newsletter band: validates the email and is honest about not being connected yet (wired in **P5.7**)
  - logo, blurb, Donate, 4 link columns, address/emails/phones, socials
  - legal line with the correct **501(c)(3)**, EIN and SCUML
  - copyright year from a `"use cache"` function (`cacheLife("days")`), because Cache Components can't prerender `new Date()` directly
  - Social icons come from `simple-icons`; LinkedIn is hand-drawn because Simple Icons removed it at LinkedIn's request
  - Logo: the **wordmark + heart mark are a placeholder** until `site.logo.*` files arrive. The real file then swaps in automatically
- [x] **P1.4 404**: `app/not-found.tsx` (status 404, noindex): branded, Home + Donate buttons, 4 suggestion cards
- [x] **P1.5 Legal pages**: `/privacy`, `/terms`, `/donation-policy` share one template, have a **"Draft, not for launch"** banner, and are `noindex` while `draft: true`
- [x] **P1.6 Redirect engine**: **built in `src/proxy.ts`, not `redirects()`**, so it's one hop for everything:
  - WordPress URLs all end in `/`; with `redirects()` they would take 2 hops (slash strip, then redirect)
  - `skipTrailingSlashRedirect` is on, and the proxy strips slashes itself (308)
  - Rules live in `src/content/data/redirects.ts`. Campaign redirects come from `legacyCampaignSlugs` in that file (no longer a campaign field, so editors never see it); event and post redirects are **generated from their `legacySlug`/`legacyPath`**
  - 301 for moved pages, 302 for `/taste-of-hope` (pending client), 410 (branded, noindex) for theme demo, shop leftovers and WordPress internals
  - only `utm_*` params are kept
  - `e2e/redirects.spec.ts` checks all **99 sitemap URLs** + 11 extras: one hop each, expected targets, **no chains**
  - Targets for pages not built yet return 404 until their phase
- [x] **P1.7 Metadata defaults**:
  - title template, description, Open Graph + Twitter card defaults
  - `icon.svg` and `apple-icon.tsx`
  - a branded **`opengraph-image.tsx`** (Manrope via `next/og`, prerendered static)
  - the default Next favicon is removed
- [x] **Done when:** met. Playwright: **143 tests pass**, covering:
  - the shell on every route
  - keyboard dropdown, drawer focus trap and return
  - the footer facts
  - the 404 status
  - legal noindex
  - OG image and icon served
  - axe WCAG 2.2 AA on shell pages, the open menu and the open drawer (Base UI's focus-guard sentinels are excluded as a known false positive)
  - Visual review was done at 1440 and 390
- Packages added: `simple-icons` (CC0 brand glyphs). `@tailwindcss/typography` was **not needed**, because `<RichText>` styles rich text with our tokens.

---

## Phase 2: Simple, mostly static pages ●●○○○

Read first: `guides/third-party-libraries.md` (YouTube + Maps), `guides/videos.md`, `guides/lazy-loading.md`.

Every page in P2–P4 must meet the **page Definition of Done** (bottom of this file).

**Status (3 Dec 2026): done.** Page copy lives in `src/content/data/pages.ts` (validated by the `pages` schema, read via `getPage()`).

- [x] **P2.1 Contact** `/contact`:
  - email, phone and office cards; social links
  - a "form coming soon" card with a working email route (form in P5)
  - **click-to-load Google Map** using the keyless embed URL, so no API key is in the page and nothing loads from Google until the visitor asks. `@next/third-parties` wasn't needed (its Maps embed requires an API key)
- [x] **P2.2 Gallery** `/gallery`:
  - bento grid of the 9 albums with titles and locations
  - `yet-another-react-lightbox` (keyboard, swipe, captions, counter), **lazy-loaded only when a photo is opened**; it shows our placeholder until real photos exist
  - `/gallery/[slug]` deferred until albums have more than one photo
- [x] **P2.3 Careers** `/careers` + `/careers/[slug]`:
  - job cards; detail page with a facts sidebar and "Apply by email" (subject prefilled)
  - stale $3800 block dropped; a no-openings fallback message
  - **Unknown slugs return a real 404** via `src/lib/known-routes.ts` in the proxy. With Cache Components, `notFound()` inside a streamed page can only add `noindex` under a 200. **Add every new dynamic route there.**
- [x] **P2.4 Impact** `/impact`: intro + a child's quote, stats band, 4 action tiles, leadership quotes, CTA. The report section is **hidden until `report.file` is set** (todo for the PDF)
- [x] **P2.5 About** `/about`:
  - mission/vision cards, story, video modal, stats, 12 core values ("Nurturing" fixed), testimonials, CTA
  - **Team is a section (`/about#team`)**, not a separate page; the menu links there and `/about/team` redirects
- [x] **P2.6 Volunteer** `/get-involved/volunteer`: join pitch + points, volunteers count, volunteer/coordinator grid, video, testimonials, and an apply section pointing at volunteer@. The theme's progress bars are dropped. `/get-involved` redirects here
- [x] **P2.7 Partner** `/get-involved/partner`: 4 partner types, product donations / point-of-sale (amber band), supporters marquee, enquiry section
- Shared sections added: `CtaBand`, `StatsBand` (picks its column count to avoid a lonely last row), `TestimonialsSection`, `TeamGrid`, `FormPlaceholder`, `MapEmbed`, `GalleryGrid`, `JobCard`
- **Fixes found by testing:**
  - low-contrast semi-transparent white text on red
  - an invalid `<dl>` structure
  - the long email button forcing sideways scroll on phones; `body` now has `overflow-x: clip` as a safety net, and a test checks that no text runs off the screen
  - `MediaImage` no longer pulls zod into client bundles
  - tests wait for hydration (`<html data-hydrated>`) before clicking
- **Done when:** met. **176 Playwright tests pass** (stable on repeat), covering:
  - each page: 200, h1, title, description, canonical, no placeholder text, axe WCAG 2.2 AA
  - map on request, lightbox, careers flow and 404, team anchor, hidden report download, volunteer inbox, nothing off-screen on phones
  - Page weight is about 33 KB gzipped HTML. Visual review was done at 1440 and 390
- Asset slots now total **105** (`docs/ASSETS-NEEDED.md`)

---

## Phase 3: Collection templates (list + detail) ●●●○○

Read first: `api-reference/functions/generate-static-params.md`, `functions/generate-metadata.md`, `guides/view-transitions.md` (shared elements), `getting-started/route-handlers.md`.

**Status (3 Dec 2026): done.** Page copy for the list pages lives in `pages.ts` (`programs`, `news`, `events`).

- [x] **P3.1 News** `/news` + `/news/[slug]`:
  - category filter + pagination (9 per page) via the shared `FilterableGrid`
  - article page: category, date, excerpt, large image, rich text, related programs, **share links** (Facebook, X, LinkedIn, WhatsApp, email, copy link), related posts, CTA
  - the 4 posts with rewritten excerpts; old root URLs already redirect (P1.6)
- [x] **P3.2 Programmes** `/programs` + `/programs/[slug]`:
  - filter grid animated with motion `layout` + `AnimatePresence`. Chips are **real links** (`?category=`): shareable, and the page works without JS (shows all)
  - detail page: hero with the **card ➜ hero shared-element morph** (`<ViewTransition name share="morph">`), ticker, info bar, problem/solution, image strip, video + CTA headline, mission / impact / donate cards, related campaigns, "more programs" carousel. "LIVE PREVIEW" is dropped
  - sections hide when content is empty (InnovateX)
  - the grid shows the 6 listed programmes; **all 9 have pages** (the 3 hidden ones keep their URLs). `TODO(client)`: which to list
- [x] **P3.3 Events** `/events` + `/events/[slug]` + `/events/[slug]/ics`:
  - **upcoming/past** split by `getEventsByTime()` (`"use cache"` + `cacheLife("hours")`): pages stay static and roll over to "past" on their own
  - times show in the **event's own time zone** (e.g. "12 pm – 1 pm EDT", "WAT" for Lagos)
  - empty state when there's nothing upcoming (all 5 events are 2024)
  - detail page: when / where (+ Google Maps link) / organizer, register or website button, **Add to calendar** (`.ics`, UTC), share links, linked programme
  - **No date library.** `@date-fns/tz`'s `TZDate` constructor reads the current time, which Cache Components forbids during prerendering (the build failed on it). Wall-clock → UTC is now done with `Intl` (`src/lib/events.ts`, DST-safe). `date-fns` and `@date-fns/tz` were removed; only `ics` was added
- [x] **P3.4 People**: `PersonCard` / `TeamGrid` reused on About and Volunteer (done in P2)
- [x] `/programs/*`, `/news/*` and `/events/*` added to the proxy's known-routes list, so unknown slugs return a **real 404**
- **Testing notes:**
  - Under Cache Components a `useSearchParams` boundary renders in the browser *after* hydration, so the filter chips swap from fallback to live. Tests wait for `[data-filter-ready]`; for visitors, a click in that brief window can be lost
  - Two more `<dl>` nesting slips were caught by axe and fixed
- **Done when:** met. Adding an item to a content file shows it on the list, its own page, the filters, related sections and the 404 allowlist with no component changes.

---

## Phase 4: Home ●●●○○

Ref: `screenshots/home.jpg`, `screenshots-mobile/home.jpg`. Built last among the page phases because it aggregates P2–P3.

**Status (3 Dec 2026): done.** Home copy lives in `pages.ts` → `home` (validated by `homePage`).

- [x] **P4.1 Hero**: **rebuilt to match the original Slider Revolution carousel** (client decision, 3 Dec 2026: "keep it as close to the original as possible"):
  - the 3 original slides with their real copy:
    - "Feeding the body, soul, and spirit." + Discover more
    - "Give them a helping hand" + Watch Video
    - "Every kind act towards a child sparks **HOPE**", with the gold heart in the O + Watch Video
  - full-width photos with the teal duotone, amber heart doodle, cross-fade + slow zoom, text rising in on later slides
  - **modernised underneath:**
    - slide 1 is server-rendered (it's the LCP) with a single stable `<h1>`
    - pause/play button (WCAG 2.2.2); pauses on hover/focus; no autoplay with reduced motion
    - inactive slides are `inert`; dot buttons; live region only for user-initiated changes
  - slide copy, images and videos are in `pages.ts` → `home.hero.slides` (Sanity-ready)
  - The first build used a photo collage for speed; replaced at the client's request
- [x] **P4.2 Stats band**: like the original row (campaigns, funds raised, children served, volunteers), from `impactStats`
- [x] **P4.3 What we do**: 5 focus areas as a bento grid (large first tile, icon, link to the matching programme)
- [x] **P4.4 Who we serve**: image + "2+ years of serving" badge + the two giving prompts
- [x] **P4.5 Become a Hope Giver**:
  - campaign progress plus a **quick-donate picker**: One-time/Monthly, the campaign's suggested amounts, "Other" with the minimum enforced
  - native radio inputs (keyboard and screen-reader friendly)
  - it builds `/donate?campaign=…&amount=…&frequency=…` for P7
- [x] **P4.6 Urgent causes**: carousel of **active campaigns only** (ended ones disappear automatically; tested)
- [x] **P4.7 Supporters** marquee · [x] **P4.8 Testimonials** carousel
- [x] **P4.9 HopeFull** (violet): copy, points, video modal, CTA to the HopeFull campaign. `TODO(client)`: which video; "launches in August" was dropped
- [x] **P4.10 Programs carousel + latest 3 news** (the newsletter is the global footer band)
- **Performance fix:** **zod was shipping to every page** (about 100 KB) via the footer newsletter's email check. Replaced with a tiny client check (P5's Server Action validates properly). The content check also now **fails on unknown icon names**; 4 content icons had been silently falling back
- **Done when:** met.
  - **Mobile, throttled 4G + 4× CPU, cold cache: LCP 0.8 s (best of 3) to 1.8 s (single run) with the slider, CLS 0** (`e2e/perf.spec.ts`, run in its own Playwright project after everything else so CPU contention can't skew it)
  - no hard-coded copy; no ended campaigns visible; one entrance animation per section at most
  - axe WCAG 2.2 AA passes (the HopeFull eyebrow moved from amber to sun yellow for contrast on violet)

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

## Phase 6: Give hub + campaigns (read-only fundraising) ●●●●○ ✅ built 2026-12-09

- [x] **P6.1 `/give`.** Ref: `screenshots/all-donations.jpg`, `screenshots/donations-2.jpg`. 3 ways to give, offline/cheque/ACH instructions (from `givePage`; replaces the placeholder Offline text), active campaign grid, FAQ accordion
- [x] **P6.2 `/campaigns/[slug]`.** Refs: `screenshots/donations__*.jpg`. Story, gallery (fix the broken overlap layout), goal + animated progress, share buttons, related campaigns, programme link. Clean slugs (`feed-a-child`, …) with 301s from old ones
- [x] **P6.3 Progress data.** (Built as `getCampaignStats()`: offline adjustment + days left / ended; `CAMPAIGN_FIXTURES=1` shows sample figures in dev.) Accessor `getCampaignTotals()`, starting from `offlineRaisedAdjustment` plus an optional GiveWP opening balance (`TODO(client)`), with a seam for the P7 ledger
- [x] **P6.4 Temporary Donate targets.** (Built: `/donate` → campaign page or `/give#causes`; the campaign page's card form finishes on the campaign's GiveWP form.) Link to the existing GiveWP forms (cutover option B, §9.6) so P1–P6 could launch without P7
- [x] **P6.5** Campaign `status`/`endDate` logic: closed campaigns show a "This campaign has ended" state and suggest active ones
- [x] **P6.6 GoFundMe-style UI (data stubbed until P7).** Campaign page shows raised / goal / %, donor count, days left, and a **recent donors** list ("Ada O. · $50 · 2 hours ago"; anonymous donors appear as "Anonymous"). Build against `getCampaignStats(slug)` with fixture data so the UI is done before the ledger exists
- [x] **P6.8 Naira giving: BridgePay widget (spec in REBUILD-PLAN §9.7 + `docs/PAY_LINKS_AND_WIDGET_GUIDE.md`).**
  - `campaign.bridgepayEmbed` in the schema and content: the embed code staff copy from the BridgePay Business app ("Website embed" ➜ Copy embed code). Never rendered as HTML: parse the `src`, require `https://bridgepay.com.ng/pay/<22-char token>/embed`, keep the token (also accept a plain pay link or embed URL); unreadable ➜ block hidden
  - campaign page "Give in naira" block: the BridgePay widget iframe (`https://bridgepay.com.ng/pay/<token>/embed`, height 360, max-width 480, lazy, titled); only on active campaigns with a token
  - Styled to match the site already (BridgePay shipped style tokens): `bridgepayTheme` in `src/lib/bridgepay.ts`, per-campaign `bridgepayMatchStyle` (default on). Auto-height via our own postMessage listener (`bridgepay-frame.tsx`), no BridgePay script
  - Hosts accepted: `app.bridgepay.com.ng` (what the app issues), `bridgepay.com.ng`, `www.`
  - CSP (P7.8): `frame-src https://app.bridgepay.com.ng https://bridgepay.com.ng`
  - **Needs from Bread of Hope:** per campaign, a BridgePay purpose with progress switched on under "Website embed", and its copied embed code
- [x] **P6.7 Share block.** Copy-link button, WhatsApp, Facebook, X, email, plus a "Show QR code" dialog. The main QR code always encodes the campaign page (it reaches card, monthly and naira donors); a second "card only, fastest" QR to the Stripe Payment Link is added in P7.13

---

## Phase 7: Donations ●●●●● (hardest; last) ✅ code built 2026-12-09; needs Stripe test keys + Sanity project to verify end to end

**Decisions for this phase:**
- **Naira in the dollar progress bar?** If yes: an editable `ngnPerUsd` rate in site settings, read BridgePay's public `GET /pay-links/:token/progress` server-side (cached, needs BridgePay's API host URL) and fold the converted amount into `getCampaignStats`. If no: the naira progress stays inside the BridgePay widget only.
- Monthly giving, donor wall (names / amounts), PayPal (see "Waiting on the client")

Read first: `getting-started/route-handlers.md`, `guides/server-actions.md`, `guides/content-security-policy.md`, `guides/data-security.md`, `functions/revalidateTag.md`, `guides/how-revalidation-works.md`. Full spec: §9. Needs Stripe admin + legal copy (§10 Q3, Q4, Q12).

- [x] **P7.1 Donate form** `/donate` + on campaign pages: One-time | Monthly toggle, amount chips + custom (min $5), designation, cover-fee option, anonymous, company, comment, terms link. Motion micro-interactions (chip select, total update) (Built: `DonateForm` on campaign pages and `/donate` with a designation picker; prefill from the home quick-donate.)
- [x] **P7.2 Session creation.** Server Action validates the amount and campaign against the content layer (never trusts the client), creates a Stripe Checkout Session (`payment` or `subscription` mode; card, Apple/Google Pay, ACH, Link) with metadata, rate limit + Turnstile (Built: `createDonationCheckout` Server Action; in-memory rate limit + Turnstile, fails closed in production.)
- [x] **P7.3 Ledger.** Drizzle schema `donations(...)` (§9.3), migrations, idempotent upsert keyed by Stripe ID. Columns include `source` (`site_form` / `payment_link` / `offline` / `givewp_import`), `payment_link_id`, and the donor-wall fields `display_name` and `show_on_wall`. Also a `campaign_payment_links` table (§9.8) (Built, decided 2026-12-09: **private Sanity dataset** `donations` instead of Postgres/Drizzle. `src/lib/donations/ledger.ts`; a local file ledger for dev/tests.)
- [x] **P7.4 Webhook** `/api/webhooks/stripe`: raw body + signature verification; handles completed / async succeeded/failed (ACH) / `invoice.paid` / refunds / disputes / subscription updates; then `revalidateTag('campaign:<slug>')` and sends the receipt (Built: `/api/webhooks/stripe`; monthly gifts recorded from `invoice.paid`, payment intent found via Invoice Payments (API 2026-11-18.endive).)
- [x] **P7.5 Thank-you and cancelled pages** `/donate/thank-you`, `/donate/cancelled`. These read data only and never mark anything as paid (Built.)
- [x] **P7.6 Receipts.** Tax-receipt email (EIN, "no goods or services" wording, `TODO(client)` legal text) (Decided 2026-12-09: **Stripe's own receipts** for now; tax wording set in Stripe, see docs/DONATIONS-RUNBOOK.md. Custom receipts wait for Phase 5 email.)
- [x] **P7.7 Donor portal** `/donor`: email magic link ➜ Stripe Customer Portal (Changed 2026-12-10: no donor sign-ins. `/donor` tells monthly donors to email us; staff change or cancel the subscription in Stripe. `STRIPE_PORTAL_LOGIN_URL` is no longer used.)
- [x] **P7.8 Security.** CSP allowing only the Stripe domains needed, no Stripe.js sitewide, secrets server-only (Built: static CSP + security headers in next.config.ts; no Stripe.js anywhere (hosted Checkout).)
- [ ] **P7.9 Payment test matrix** (Automated part built: `e2e/donations.spec.ts` covers signatures, duplicates, refunds, out-of-order and bank-debit cases. **Manual Stripe test-mode run still needed** once keys are in; steps in docs/DONATIONS-RUNBOOK.md.) (§9.5): every case passes in test mode (including the Payment Link cases), including the Stripe CLI webhook replay and a renewal driven by a test clock
- [ ] **P7.10 (optional)** PayPal rail. (NGN is handled by BridgePay in P6.8; there's no Paystack/Flutterwave)
- [x] **P7.12 GiveWP history: not migrated** (decided 2026-12-10: start fresh). Checked the live Stripe account: **no active, past-due or trialing subscriptions**, so nothing keeps charging after cutover. Old totals can be carried as an opening balance in each campaign's `offlineRaisedAdjustment` if wanted. GiveWP and Stripe keep the old records. (`scripts/import-givewp.ts` stays available if this is ever revisited.)

**Per-campaign Payment Links (GoFundMe-style tracking; spec in §9.8)**

- [x] **P7.13 Link sync.** `syncCampaignPaymentLinks()` makes Stripe match the campaign list, and is idempotent so running it twice changes nothing: (Built: `bun run stripe:sync-links` and `POST /api/donations/sync-links`.)
  - **Active campaign with no link:** create a Stripe Product + a "customer chooses amount" Price (min $5, preset amount from the campaign), then a Payment Link with `metadata.campaign_slug`, `payment_intent_data.metadata.campaign_slug`, `source=payment_link`, and a redirect to `/donate/thank-you?session_id={CHECKOUT_SESSION_ID}`
  - **Campaign closed, archived or past its `endDate`:** deactivate the link (`active: false`)
  - **Amount settings changed:** create a new link and deactivate the old one (history kept in `campaign_payment_links`)
  - **Title changed:** update the Product name
  - Before Sanity, it runs as `bun run stripe:sync-links` and in CI on deploy. From P8 it runs on campaign publish (P8.9)
- [x] **P7.14 Payment Link checkout fields.** Collect the email; add Stripe custom fields "Name to show on the donor wall (leave blank to stay anonymous)" and an optional "In honour of". Billing address only if receipts need it (Built: optional name + "Name for donor list (blank = anonymous)" field.)
- [x] **P7.15 Webhook attribution.** The existing `checkout.session.completed` handler attributes Payment Link gifts by `metadata.campaign_slug`, falling back to a `payment_link` ID ➜ campaign lookup. Payments with no campaign go to "Where most needed" (Built.)
- [x] **P7.16 Campaign stats from the ledger.** `getCampaignStats(slug)` = succeeded gifts − refunds + `offlineRaisedAdjustment` (+ opening balance), donor count, latest N wall entries. Cached with `cacheTag('campaign:<slug>')` and revalidated by the webhook. Replaces the P6.6 fixtures (Built: `getCampaignTotals` is request-time (short cache) so a gift shows on the next view; goal/dates stay static.)
- [x] **P7.17 Staff access to links and QR codes.** Generate branded QR codes (PNG + SVG, via the `qrcode` package) for each active link. Before P8: the sync script prints a table (campaign ➜ link URL) and writes the QR files to a downloadable folder. From P8: shown in Studio (P8.10) (Built: card-only QR in the campaign QR dialog + the sync script writes PNG/SVG to `exports/payment-links/`.)
- [x] **P7.18 Reporting.** CSV export per campaign (date, amount, source, donor or anonymous, refunded), for the treasurer (Built: `/api/donations/export?campaign=`, staff token.)

---

## Phase 8: Sanity integration (deferred, "later later") ●●●○○

Read first: `guides/draft-mode.md`, `guides/how-revalidation-works.md`, `functions/revalidateTag.md`. Load the `sanity-best-practices` and `sanity-migration` skills. The Sanity MCP needs authorizing via `/mcp`.

- [x] **P8.1** Sanity project + datasets, Studio, roles. (2026-12-10: project `tsc50jyq`; datasets `production` (public) and `donations` (**private**, the Phase 7 ledger). Studio is **standalone in `../studio`** (like the portfolio Studio), not embedded at `/studio`; typegen writes `src/sanity/types.ts`. Everyone invited is trusted with donor data, so plain project roles. CORS: localhost:3333 (Studio), 3000, 3100, breadhopelife.org. **Still to do:** `sanity deploy` the Studio (auto-updates can't resolve 6.28.1 yet; retry), a `development` dataset if wanted.)
- [x] **P8.2** Schemas: **every page and list is in the Studio (2026-12-10).** Pages (Home, About, Programmes, Impact, News, Events, Gallery, Give, Donation pages, Volunteer, Partner, Careers, Contact, Policy pages) and lists (Campaigns, Programmes + categories, News + categories, Events, Gallery albums, People, Jobs, Testimonials, Supporters, Focus areas, Impact numbers, Site settings). Programme fields on campaigns and gallery albums are references. Still in code on purpose: the logo, the 404 page, redirects (P8.7) and old WordPress addresses.
- [x] **P8.3** Imported everything into Sanity (105 documents, 107 photos, plus 7 programme video covers). The one-off import script was removed with the local files (P8.8).
- [x] **P8.4** Accessors read Sanity with the same names and cache tags; results checked with the zod schemas. Sanity is the only source (P8.8): a missing or invalid page document fails the build; a bad list item is skipped and logged. One generic loader (`src/sanity/data/generic.ts`) converts photos, references, slugs, files and YouTube links; only campaigns keep a typed GROQ query (scripts read them uncached). The proxy's 404 lists (campaigns, programmes, news, events, jobs) come from Sanity (1-minute cache). Sanity photos are resized by Sanity's CDN (`ContentImage` loader), not our server.
- [x] **P8.5** Live updates: `<SanityLive />` (open pages) + `/api/sanity/webhook` (signed; expires tags by type; ignores drafts). Round-trip tested locally. **Production:** create the webhook in sanity.io/manage (settings in the route file and DONATIONS-RUNBOOK) with `SANITY_REVALIDATE_SECRET`.
- [ ] **P8.6** Draft Mode + Visual Editing / Presentation tool
- [ ] **P8.7** Redirects editable in Sanity (`redirect` docs ➜ build-time `redirects()` or `proxy.ts` lookup)
- [x] **P8.8** Local content removed (2026-12-10): `src/content/data/*` (except the redirect list, now `src/content/redirects.ts`), `src/content/index.ts`, the import and asset-list scripts, and the 20 MB of old-site photos in `public/images/legacy` (all in Sanity now). Only the logo files stay, in `public/images/logo`. Old event/news addresses are listed in the redirect file. `content:check` now checks the published Sanity content (placeholder text, unknown icons, photos without alt text, expired live campaigns, duplicate addresses). CI needs repository variables `NEXT_PUBLIC_SANITY_PROJECT_ID` and `NEXT_PUBLIC_SANITY_DATASET`.
- [x] **P8.9 Campaign publish ➜ Payment Link.** The publish webhook syncs that campaign's link (create / replace / switch off; deleting or unpublishing switches it off). The link lives in the private ledger (not written back to the campaign, so drafts can't wipe it) and shows in the Studio's Donations tab. Needs the production webhook (P8.5); locally run `bun run stripe:sync-links`.
- [x] **P8.10 Studio "Donations" tab** on each campaign: raised (online + offline) vs goal, gift count, the Stripe link (status, copy, open), its QR (PNG download) and the campaign-page QR card, and the 25 latest gifts (refunds, clearing, failed), live-updating. Reads the private dataset with the editor's own login. (CSV export stays on `/api/donations/export`.)
- [x] **P8.11 "Match widget with Bread of Hope style" checkbox** (campaign → Naira tab, under the embed code; on by default) with a live widget preview; the embed code is validated as a BridgePay widget.
- [ ] **P8.12 Daily link sync.** A scheduled job (host cron) calling `POST /api/donations/sync-links`, so a campaign whose end date passes has its Stripe link switched off without anyone publishing it again.
  - The behaviour already exists (P6.8): the Studio checkbox maps to the campaign's `bridgepayMatchStyle`, and the site adds `bridgepayTheme` (built from our design tokens) to the widget URL. Editors only paste and tick; they never edit iframe code
  - Studio validates the pasted code with `parseBridgepay()` and shows an error if it isn't a BridgePay widget
  - Studio shows a small live preview of the widget under the checkbox
- [ ] **Done when:** an editor can add a programme, **create a campaign and immediately get a working donation link + QR code**, end a campaign (link switches off automatically), post news, update a stat and add a redirect, all with no deploy

---

## Phase 9: Assets, SEO, QA, launch ●●●○○

- [ ] **P9.1 Real assets.** Replace photos in the Studio where needed. Flagged at import: **stock photos** on the HopeFull programme (hero, 3 gallery photos, video cover) and the home HopeFull video cover; **origin/consent to confirm** for the Nutrition4Winners logo and the photos of Favor Adah Paul and Hamza Sallau.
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

- [x] ~~Canonical impact numbers + as-of dates (§5.1)~~ — decided 2026-12-09: the team will keep these up to date themselves in Sanity (P8); the site ships with the current figures
- [ ] Monthly giving yes/no — blocks P7.1
- [ ] Donor wall: show names? show amounts? (client unsure as of 2026-12-09; build it switchable, default off) — blocks P6.6, P7.14
- [x] ~~QR codes~~ — decided 2026-12-09: **yes, wanted.** Each campaign gets a downloadable QR code (PNG + SVG) for flyers, banners and slides. Default target: the campaign page (works for card, monthly and naira/BridgePay donors); also offer a "card only, fastest" QR straight to the Stripe Payment Link — P6.7, P7.17
- [x] ~~Payment rails, NGN~~ — decided 2026-12-09: **Stripe** for global (USD etc.) gifts, **BridgePay** (bridgepay.com.ng) for naira. How it works: `docs/PAY_LINKS_AND_WIDGET_GUIDE.md` + REBUILD-PLAN §9.7. Bread of Hope already has a BridgePay Business account; each campaign = one BridgePay purpose, shown on its campaign page through the BridgePay widget (P6.8). Whether naira also counts toward the dollar bar is decided in Phase 7
- [ ] Admin access: WP, Stripe, PayPal, DNS — blocks P5.7, P7.12, P9.5
- [ ] Current programmes and campaigns + end dates — blocks P3.2, P6
- [ ] Team list, titles, photos — P2.5, P3.4
- [ ] Testimonial wording + consent; consent for children's photos — P2.4, P4.8, P9.1
- [ ] Careers roles still open? How to apply? — P2.3, P5.6
- [ ] Shop: drop? Taste of Hope: what is it? — P1.6 redirect targets
- [ ] Legal copy (privacy, terms, donation policy, receipt wording) — P1.5, P7.6
- [ ] Impact Report PDF(s) — P2.4
- [ ] **All photography, logos and partner logos** — P9.1
