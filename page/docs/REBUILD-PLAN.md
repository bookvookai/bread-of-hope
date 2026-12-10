# Bread of Hope — Website Audit & Rebuild Plan (WordPress ➜ Next.js + Sanity)

**Site audited:** https://breadhopelife.org/
**Audit date:** 2 December 2026
**Target stack:** Next.js 16.5 (App Router, already scaffolded in this repo with React 19.3, Tailwind 4, React Compiler, Bun) + Sanity CMS
**Status:** Understanding & planning only. No code yet. **Execution checklist: [`/todo.md`](../todo.md)**. It reorders this plan so that Sanity comes later (Phase 8; local typed content until then), images use placeholders until assets arrive, and it adds a modern UI/motion package stack.

> This plan supersedes and extends [`chatgpt-rebuild-plan.md`](./chatgpt-rebuild-plan.md). Section 3 lists what that plan got right, what it missed, and what this audit now confirms. Commercials (budget/milestones) from that plan are **not** re-priced here. Section 11 notes where the confirmed scope affects them.

---

## 0. How this audit was done (and its limits)

- Pulled the full WordPress sitemap (`/wp-sitemap.xml`): **107 public URLs** across pages, posts, GiveWP donation forms, "case" (programme) posts, events, theme templates and taxonomy archives.
- Crawled every URL with headless Chrome (104 of 107 fully captured; `/volunteerss/` crashed the browser every time, so I read its raw HTML instead; two `gva_template` theme pages were skipped) and saved a **full-page desktop screenshot** (1440px), extracted text, headings, links, images, forms, iframes and third-party requests. I also took **mobile screenshots** (390px) of the 14 key pages.
- Walked the donation flow up to, **but not including**, the final "Donate Now" submit. I didn't make any payments or submit any forms.
- Checked every internal link one by one, probed the public WP REST API (`/wp-json`) for content, events and media, and measured server response times.

**What I couldn't see without admin access:** WP admin, plugin settings, GiveWP donation and donor records, the Stripe and PayPal dashboards, email settings, where the newsletter form sends data, and hosting. Anything that depends on those is marked **(needs admin)**.

**Artifacts in this repo:**

| Path | What |
|---|---|
| `docs/audit/screenshots/*.jpg` | Full-page desktop screenshot of every crawled URL (filename = URL path, `/` ➜ `__`) |
| `docs/audit/screenshots-mobile/*.jpg` | Mobile screenshots of the 14 key pages |
| `docs/audit/donation-flow/` | Donation form steps, gateway list, donor dashboard and confirmation/failed pages |
| `docs/audit/pages/*.json` | Extracted text, headings, links, images, forms and iframes per URL (use as the content source during migration) |
| `docs/audit/page-inventory.md` | Auto-generated table of every URL with status, word count and problem flags |
| `docs/audit/sitemap-urls.txt` | Raw sitemap URL list with last-modified dates |
| `docs/audit/media-inventory.json` | Public media library listing |
| `docs/audit/_linkcheck.txt`, `_inbound.json` | Link-health results and which page links where |

---

## 1. Executive summary: what the audit found

The site *looks* polished (a purchased ThemeForest charity theme, "Paroti" by Gaviias), but under the surface it is a half-finished theme install with real content layered on top. The most important findings:

1. **No working contact form anywhere.** Every form is a Contact Form 7 shortcode, but CF7 is not installed, so visitors see the literal text `[contact-form-7 id="7" title="Contact Form"]`. This affects Home, Contact, Volunteers, Careers and Give. Volunteer sign-ups, partnership requests and job applications currently have **no way in** except email.
2. **The donation system works but is confusing and partly misconfigured.**
   - It runs on **GiveWP 4.20 in live mode, USD only**. Five gateways are enabled: **Offline/cheque (the default option)**, **Stripe card**, **Stripe Checkout**, **PayPal Standard** and **PayPal Donations ("Credit Card")**.
   - The Offline option still shows the plugin's placeholder text: *"You can customize instructions in the forms settings."*
   - **Monthly giving is promised** in three places (Give page, programme pages, the homepage "$25 a month" line), but **the GiveWP Recurring add-on is not active**. The form only offers "One time".
   - The same donation forms render in **two different UIs**: an iframe multi-step form on some campaigns and an older inline form on others.
   - A **Donor Dashboard** is linked in the main nav but rendered blank in testing.
   - The donation form requires "Agree to terms", but **there is no Terms or Privacy page** (both return 404).
3. **Impact numbers contradict each other across pages** (see §5). Examples: children served is **18,356** on Home, **16,151** on About and **"18000+"** on Programmes; children off the street is **352** vs **313** vs **"over 300"**.
4. **Stale and leftover content everywhere.**
   - All 5 events are in the past (latest was Nov 2024). The "Summer Fundraising Campaign" (2024) is still the featured homepage campaign. "Support our 2025 Hope Tour" is still live.
   - Theme demo pages are public and indexable: Lorem-ipsum "organic farm" pages, a contact page with a London Eye map and fake New York address, "Sample III/IV", the WordPress "Sample Page", and WooCommerce cart/checkout/my-account pages with raw shortcodes.
   - **12 theme layout templates are public URLs** (`/gva_template/...`).
5. **Links pointing to the wrong place.**
   - "View All News" goes to the **theme vendor's demo site** (gaviaspreview.com). 10 pages link there.
   - The blog "Donate Today" CTA links to a WordPress Customizer preview URL that returns **HTTP 500**.
   - Campaign category links in every campaign sidebar return **404**.
   - A sitewide `mailto:contact@example.com` is in the markup.
   - The **Blog** nav item points to a single post instead of the blog index.
   - "View our 2023 Impact Report" goes to an **empty page**. A 3D-flipbook plugin is installed but no PDF is configured, and there's no PDF in the media library.
6. **Performance and hosting.** Server response was **1.5–15 s** (homepage TTFB 14.7 s on one cold request). The host **timed out under just 3 concurrent browser sessions**. The pages load Elementor, Elementor Pro, Slider Revolution, GiveWP, Events Calendar and Stripe.js on every page, including pages with no donation form.
7. **SEO basics are missing.** **0 of 102** pages have a meta description or an `og:image`. There's no SEO plugin. URLs are inconsistent (`/initiatives-and-programs-2/`, `/donations-2/`, `/feedachild-2/`, `/case/...` for programmes). 63 of 64 public media items have no alt text, and many files are raw `WhatsApp-Image-…jpeg` exports.

**Recommendation:** Rebuild rather than reproduce. The real content is small and well-structured: about 9 programmes, 7 campaigns, 4 blog posts, 5 events, about 15 people, about 15 testimonials, 9 gallery albums and 4 job listings. It maps cleanly into Sanity. The donation system is the only hard part and should be built last, on **Stripe directly** (the organisation already has a live Stripe account connected), with PayPal as an optional second rail.

---

## 2. Current technical profile (verified from public markup)

| Layer | Current | Notes |
|---|---|---|
| CMS | WordPress 7.1.5 | Single author account "Bread of Hope" |
| Theme | **Paroti** (Gaviias / ThemeForest charity theme) + `paroti-themer` | Header, footer and single templates are built as `gva_template` posts, which are **publicly routable** |
| Page builder | Elementor 4.4.2 + Elementor Pro | Elementor AI/MCP REST endpoints exposed. The newsletter form is an Elementor Pro form; where it sends data needs admin |
| Donations | **GiveWP 4.20.0** (live mode) | USD; amount levels $10/25/50/100/250 + custom; min $5. Gateways: offline (default), stripe, stripe_checkout, paypal, paypal-commerce. Fields: first/last name, email, company yes/no, anonymous, comment, terms checkbox. Recurring add-on **not active**. A donor dashboard is embedded |
| Events | The Events Calendar (Tribe) | 5 events, all past. Google Maps embed key exposed in page source (normal for embeds, but it should be referrer-restricted) |
| Sliders | Slider Revolution 6.6.20 | Hero only |
| Flipbook | Interactive 3D FlipBook | Installed, not configured |
| Forms | Contact Form 7 shortcodes | **Plugin missing, so every form is broken** |
| Shop | WooCommerce pages/shortcodes | **Plugin missing.** "Shop" is in the nav but the page is empty |
| Hosting | nginx with page cache (`X-Cache: HIT`) | Slow origin; struggles under light concurrency |
| Fonts / colours | Manrope (headings), Inter (body) | Brand palette from Elementor globals: red `#E93624`, teal `#138999`, deep teal `#144047`, amber `#F0AB24`, yellow `#F5E822`, near-black `#000A0C`, light `#F1F6F7` / `#DDE8EA`, text grey `#768385`. A purple (`~#9355E8`) is used on the HopeFull block |
| Social | FB/IG/X `breadofhopefdn`, YouTube `@breadofhopeTV`, LinkedIn `bread-of-hope-inc` | |
| Org facts in footer | "BOH-USA is a recognized 501(c)(3)… Tax ID 88-0791190. Foreign registration: SCUML RN SC 151415128" | Footer misprints this as **"501©(3)"** |
| Contact facts | 70 Birch Alley Suite 240, Beavercreek, OH 45440; hello@ / volunteer@breadhopelife.org; +1 (937) 999-7439; +234 818 692 0365 | |

---

## 3. Reconciling with the earlier (ChatGPT) plan

| Earlier plan said | Audit result |
|---|---|
| "Payment provider unverified; don't assume Stripe/PayPal" | **Now verified from the public form:** GiveWP is connected to a **live Stripe account** (Stripe Elements + Stripe Checkout) **and** PayPal (Standard + PayPal Donations/Commerce). Offline/cheque is the default. **Still needed (admin):** who owns the Stripe and PayPal accounts, historical transaction volume, and whether any PayPal or Stripe subscriptions exist outside GiveWP. |
| "Bachs" as a provider | **Resolved 2026-12-09: naira goes through BridgePay (§9.7).** Original note: No trace of it on the site. Ask the client exactly what they mean. Possibly a Nigerian processor (Paystack/Flutterwave) for NGN giving, or ACH bank transfer ("ACH" sounds like "Bachs"). **ACH is already available through Stripe** (US bank debit), so this may already be covered. |
| Sitemap: Our Story / Mission & Vision / Team / Impact as separate pages | Today these are **all on one About page**. "Team" is the **Volunteers ("Hope Dealers")** page. The "Impact Report" nav item actually goes to a testimonials page. My recommendation is in §6. |
| Partners page | `/our-partner/` is an empty demo page. Partners exist only as a homepage logo strip (School of Power / Queen Belemzy Ministries, Step In Doctors, Caring Partners International, Nutrition4Winners, plus others). |
| Gallery: photos + videos | The gallery is **9 photo tiles** (title + location), not albums. Videos are **YouTube links** scattered on Home, About and programme pages, plus a YouTube channel. |
| Missed entirely | **Careers** page (4 roles), **Events** (Events Calendar), **Donor Dashboard**, **Shop** (empty), **Impact Report** (missing PDF), **Taste of Hope** (empty page, purpose unknown), **newsletter signup**, **legal pages** (none exist), **search**. |
| Content model was generic | The `case` (programme) template is very consistent (title, 4 ticker phrases, Program/Impact/Region, problem, solution, mission, impact story, CTA, image gallery). It maps 1:1 to a Sanity schema (§7). |
| "Campaign totals from verified payments" | Confirmed as necessary. Today the totals are GiveWP's own, and they look wrong: the homepage stats counter says **$126,700 raised** while only one campaign shows any money raised (**$3,780**). |

---

## 4. Current information architecture

### 4.1 Main navigation (desktop and mobile)

```
Home                         → /
About Us ▾                   → /about/
  ├ About                    → /about/
  ├ Initiatives and Programs → /initiatives-and-programs-2/
  ├ Volunteers               → /volunteers/
  ├ Impact Report            → /testimonials/        (testimonials page, not a report)
  ├ Gallery                  → /gallery/
  ├ Shop                     → /shop/                (empty page)
  └ Careers                  → /careers/
Give ▾                       → /all-donations/
  ├ Donate                   → /donations-2/
  └ Donor Dashboard          → /donor-dashboard-page/ (renders blank)
Events                       → /events/
Blog                         → /off-the-streets-back-to-school-…/  (a single post, not the index)
Contact                      → /contact/
[DONATE NOW] button          → /donations-2/
Top bar: address · email · FB · X · IG · YT · search
Mobile top bar shows the phone number instead of the address; hamburger menu
```

### 4.2 Footer

Logo · "Beavercreek, Ohio" · **Links:** Recent causes (→ programmes), About us, Contact Page, Gallery, Events · **Bread of Hope:** HopeFull App, Off the Street and Back to School, Breakfast and a Book, Give them education (→ /all-donations), Start a fundraising (→ /contact) · **Contact:** email, phone · "Reach Children Globally and Give Hope" + Donate · Newsletter strip ("Sign up to receive news and updates": email-only Elementor form) · 501(c)(3)/EIN/SCUML line · © 2024.

### 4.3 URL inventory and disposition

**R** = rebuild · **M** = merge into another page · **D** = drop (410 or redirect home) · **→** = 301 target in the new site

| Current URL | What it is | Disposition |
|---|---|---|
| `/` | Home | **R** `/` |
| `/about/` | About (mission, vision, story, stats, team strip, values, testimonials, video) | **R** `/about` |
| `/initiatives-and-programs-2/` | Programme grid with category filter | **R** → `/programs` |
| `/case/{slug}/` ×9 | Programme detail (InnovateX is **empty**) | **R** → `/programs/{slug}` |
| `/case/` and `/category-portfolio/*` ×8 | Archive pages with Lorem excerpts and near-empty category pages | **D** → `/programs` (filtering becomes a query param) |
| `/volunteers/` | "Hope Dealers": team grid, stats, testimonials, join CTA | **R** → `/get-involved/volunteer` (team section becomes `/about/team`, see §6) |
| `/volunteerss/` | Older duplicate of Volunteers | **D** → `/get-involved/volunteer` |
| `/testimonials/` | "Impact Report" page: quotes + link to the missing report | **R** → `/impact` (merged with stats and the report download) |
| `/impact/` | Empty (the flipbook target) | **M** → `/impact` |
| `/gallery/` | 9 photo tiles | **R** `/gallery` |
| `/careers/` | 4 roles + testimonials + CTA | **R** `/careers` (roles in Sanity, each with a detail/apply page) |
| `/shop/`, `/cart/`, `/checkout/`, `/my-account/` (+ `-2` variants) | Empty WooCommerce leftovers | **D**, unless the client wants a shop (open question) |
| `/all-donations/` | "Give" hub: ways to give (money, partner, products) + campaigns + contact | **R** → `/give` |
| `/donations-2/`, `/donations-grid/`, `/donations/` | Three duplicate campaign grids | **M** → `/give` (or `/campaigns`) |
| `/donations/{slug}/` ×7 | Campaign detail + donation form | **R** → `/campaigns/{slug}` (clean up slugs: `feedachild-2` ➜ `feed-a-child`, etc.) |
| `/give/{slug}?giveDonationFormInIframe=1` | GiveWP iframe endpoint | **D** (redirect to the matching campaign) |
| `/donations/category/*` | 404 today | **D** → `/give` |
| `/donor-dashboard/`, `/donor-dashboard-page/`, `/donation-history-page/` | GiveWP donor portal | **R** as `/donor` (magic-link to the Stripe Customer Portal, Phase 7) |
| `/donation-confirmation*`, `/donation-success-page/`, `/donation-failed*`, `/failed-donation-page/` (7 URLs) | GiveWP result pages; some contain Lorem demo content | **R** as `/donate/thank-you` and `/donate/cancelled` |
| `/events/`, `/events-page/`, `/event/{slug}/` ×5, `/events/category/*` | Events Calendar | **R** → `/events`, `/events/{slug}` |
| `/blog/`, `/news/`, `/author/breadofhope/`, `/category/*`, `/tag/*` | Blog indexes and taxonomy archives | **R** → `/news` (one index; category filter). Tags **D** |
| `/{post-slug}/` ×4 | Blog posts at the root | **R** → `/news/{slug}` with a 301 from the old root slug |
| `/contact/` | Contact | **R** `/contact` |
| `/contact-2/`, `/our-partner/`, `/our-awards/`, `/sample-page/`, `/sample-2/`, `/taste-of-hope/` | Demo/empty pages | **D** (ask about Taste of Hope) |
| `/gva_template/*` ×12 | Theme template posts | **D** (410) |
| `/wp-admin`, `/wp-login.php`, `/wp-json/*`, `/feed/` | WP internals | **D** (410) |

---

## 5. Content findings (page by page)

### 5.1 Data-quality problems to resolve with the client *before* migration

**Impact figures** (all currently hard-coded in Elementor):

| Metric | Home | About | Programmes page | Other |
|---|---|---|---|---|
| Children served | 18,356 | 16,151 | "18000+" | — |
| Children off the street / back to school | — | 313 | — | 352 (programme + blog), "over 300" (volunteer quote) |
| Meals served | — | 4,875 | — | "Over 5000 meals" (Hope Meal programme) |
| Hope Tour children | — | — | — | "Over 6000" (stat bar) vs "over 5000 across 12 countries" (same page) |
| Volunteers | 102 | — | — | "over 100" (Volunteers page) |
| Countries | — | 12 | — | 12 |
| Funds raised | $126,700 | — | — | Campaign totals add up to $3,780 |
| Years serving | "2+" | "past 2 years" | — | — |
| Total campaigns | 6 | — | — | 7 published forms |

➜ **Fix:** a single `impactStats` singleton in Sanity, each stat with an "as-of" date and a source note. Every page reads from it, so there's one number per metric.

**Other content problems:**

- **Testimonials:** quotes are duplicated with different attributions. "Hamza Ibrahim, Student and State-Coordinator" and "Hamza Sallau, Volunteer and State Coordinator" are the same quote. Kehinde Daramola's quote appears in two versions. Fix: one `testimonial` document per quote, referenced wherever it's needed.
- **Team roles conflict:** Taiye Edeni appears as "National Coordinator", "Program Coordinator", "Program Director" and "Co-ordinator". Abdulkudus Bello appears as "TechXcite Coordinator" and "TechXcite Program Lead". Joel Elebiyo appears as "Volunteer & Design Lead" and as "Board Member" (on the duplicate `/volunteerss/` page). Fix: one `person` document per person.
- **Placeholder text:**
  - Blog excerpts all read *"There are many variations of but the majority have simply free text."*
  - The TechXcite Dayton event description is Lorem ipsum, and the TechXcite Nigeria event website is `http://example.com/`.
  - The programme archive has Latin excerpts.
  - The blog sidebar has "SPECIAL ADVISORS / Quis autem vel eum…".
  - The Offline donation instructions are the plugin default.
- **Empty or near-empty pages:** InnovateX programme, Impact, Taste of Hope, Shop, plus the confirmation, failed and dashboard pages.
- **Stale items:** all events are past; the Summer 2024 campaign is featured; the "2025 Hope Tour" campaign is live in Dec 2026. HopeFull says it "launches in August" with no year. Careers roles have no posted dates, and job requirements (e.g. "degree in International Relations and a master's…") may be stale. © 2024.
- **Partially hidden programmes:** the Programmes grid shows 6 of 9 programmes. Hope Meal Initiative, Hope for Learning and Hope Medical Intervention exist but aren't listed. The filter counts are also wrong ("School [0]", although Hope Meal is tagged School).
- **Campaign ↔ programme links** are informal. For example, "Feed a Child" is the Hope Meal Initiative, and "Help us build the HopeFull app" is HopeFull. These should be real references in Sanity.

### 5.2 Per-page content notes (source of truth for rebuild)

**Home (`/`)**, top to bottom:
1. Top bar
2. Header
3. Hero slider: "Feeding the body, soul, and spirit." / "We are brightening futures, one child at a time." / Discover More
4. 4 stat counters
5. "We are Hope Dealers / What we do": intro + carousel of 5 focus areas (Healthcare, Skills, Shelter, Food, Education)
6. "Who We Serve" with a "2+ Years of Serving" badge and 2 feature bullets ("Sponsor a child to go to school", "Donate to help feed a child")
7. "Become a Hope Giver" inline quick-donate (amount buttons; uses the Summer campaign form) + "Help us serve more children / 100% of the dollars…" with a progress bar
8. "Find urgent causes": campaign carousel
9. "Organization and Corporate Supporters" logo strip
10. Testimonials carousel
11. Purple HopeFull promo with a video button + (broken) form
12. Programme image carousel
13. "Latest news & articles" (3 posts)
14. Newsletter strip
15. Footer

**About (`/about/`):**
- Hero: "Feeding the Body, Soul, and Spirit."
- "Only one mission: Bring Hope to Children Across the Globe."
- Mission statement, vision statement and a long "At Bread of Hope…" paragraph
- YouTube video (`sPGCIZIfapA`)
- "We're here to bring Hope" CTA
- 4 stats
- "Hope Dealers": team carousel of 4 (Vivian Elebiyo-Okojie, Founder; Kehinde Daramola; Abdulkudus Bello; Taiye Edeni)
- **Core values**: Youth Development, Spirituality, Hope, Education, Sustainability, Wellbeing, "Nuturing [sic] the next generation", Partnership, Youth Power, Happiness, Children-centric, Respect
- Testimonials

**Programmes (`/initiatives-and-programs-2/`):** filterable grid (categories: School, Food, Skills, Healthcare, Education, Recreation, Missions, Entrepreneurship) + "We Have Served More Than 18000+ Children Globally."

**Programme detail (`/case/*`):** a consistent template.
- Page hero, then a scrolling ticker of 4 "Word / SUBTITLE" pairs
- 3-image strip
- Info bar: Program · Impact · Region + "LIVE PREVIEW" button (theme leftover; usually links to the demo or nowhere)
- Problem statement and "How We Solve This Problem"
- Image + video button, with a coloured CTA headline
- 3 check-items: Our mission / Impact stories / Donate…
- "Learn more about our Events and Programs" + programme carousel

The 9 programmes:

| Programme | Category | Impact line | Region |
|---|---|---|---|
| Hope Tour | Missions | Over 6000 children impacted | Global |
| HopeFull | Food | To serve children in Dayton | Ohio |
| TechXcite | Skills | Over 200 students | Africa & USA |
| InnovateX | Entrepreneurship, Skills | — (**empty page**) | — |
| Children of the Slum | Recreation | Over 200 children served | Global (links to childrenoftheslum.com) |
| Off the Street, Back to School | Education | 352 children back to school | Nigeria |
| Hope Meal Initiative | Food, School | Over 5000 meals served | Global |
| Hope for Learning (incl. "Turtle Tutoring") | Education | "Education everywhere for anyone" | Nigeria |
| Hope Medical Intervention (incl. Hope Children's Clinic) | Healthcare | Medical mission impacted over 600 | Nigeria |

**Volunteers (`/volunteers/`):**
- Team grid of 6: Kehinde Daramola (Volunteer), Taiye Edeni (National Coordinator), Ayodeji Atta (Videographer/Photographer), Gibson Okojie (Board Member), Joel Elebiyo (Volunteer & Design Lead), Ali Abdullahi (State Co-ordinator)
- Video
- "Join us": volunteer-run organisation, 100+ volunteers, coordinators. The "Volunteer Run 100% / Partners 10%" bars look like theme leftovers
- Testimonials
- "Become a Hope Dealer" + (broken) form

**Impact Report (`/testimonials/`):**
- "Learn more about our global impact", "We are Hope Dealers" paragraph, 1 student quote (Mike, Benin Republic)
- 4 action tiles: Support / Prayers / Volunteer / Donation
- "View our 2023 Impact Report" (goes to the empty `/impact/`)
- Leadership quotes (Bello Abdulkudus, Vivian Elebiyo-Okojie, Taiye Edeni)

**Gallery (`/gallery/`):** 9 tiles (Hope Tour 2022 Benin Republic; Hospital Refurbishment, Kogi State; Medical Mission, Kogi; Children of the Slum Movie Day; Children of the Slum Makoko, Lagos; Hope Tour 2022 Gambia; Hope Tour 2023 Kenya; TechXcite Abuja; Child Education). Lightbox only.

**Careers (`/careers/`):**
- 4 roles: Program Manager (part-time, HopeFull Dayton), International Program Manager (full-time), Social Media Intern (remote), Media Intern (flexible)
- Every role has "Apply now" with no working target
- Testimonials
- "We need $3800 for our Breakfast and a book summer program" (stale)
- (broken) form

**Give (`/all-donations/`):**
- "Support our work globally"
- 3 ways to give: Monetary Donation ("monthly or one-time"), Partner with us, Donate Products (incl. point-of-sale round-up)
- "What we do" carousel, campaign grid, contact block

**Donate (`/donations-2/`):**
- "Donation Platform / Your tax-deductible donation…"
- Campaign grid
- "Become a Hope Giver" + founder quote (Vivian Elebiyo)
- 4 action tiles

**Campaign detail (`/donations/*`):**
- Hero "Donation Platform"
- Image gallery (layout overlaps and leaves empty space)
- Category badge, progress bar and goal/raised
- Title, then the donation form (inline on 5 forms, iframe multi-step on 2)
- Description
- Sidebar: categories (404 links), share buttons, 3 other campaigns

The 7 campaigns:

| Campaign | Goal | Raised | Category | Form UI |
|---|---|---|---|---|
| Summer Fundraising Campaign | $15,000 | $3,780 | Campaign | iframe |
| Support all our programs | $10,000 | $0 | — (not in grids) | iframe |
| Support our 2025 Hope Tour | $30,000 | $0 | Missions | inline |
| Breakfast and a Book Summer Program | $1,000 | $0 | Feeding Program | inline |
| Help us build the HopeFull app | $5,500 | $0 | Feeding Program | inline |
| Feed a Child (Hope Meal) | $6,500 | $0 | Education, Feeding Program | inline |
| Off The Street, Back To School | $18,000 | $0 | Education | inline |

**Events (`/events/`):** Events Calendar list, month and day views; all past. Events:
- Breakfast and a Book (1 Jun 2024, Fairborn)
- InnovateX (15 Jun 2024; registration via bit.ly)
- TechXcite Nigeria (25–27 Jul 2024, Abuja)
- Hope Tour 2024 (20 Sep–3 Oct 2024; site tour.breadhopelife.org)
- TechXcite Dayton (23 Nov 2024)

`/events-page/` is an Elementor-built duplicate listing.

**Blog:** 4 posts (Apr–May 2024): Off the Streets/Back to School; Breakfast and a Book with Greene County Library; Vital Link Between Healthy Meals, Education and School Retention; TechXcite. Categories: education, food, nutrition, technology. 6 tags. Comments are login-only (none exist).

**Contact (`/contact/`):** emails (hello@, volunteer@), US address, US and Nigerian phone numbers, Google Map, socials, (broken) form.

---

## 6. Proposed new sitemap and URL scheme

Clean, English, no numeric suffixes. Every old URL gets a 301 (managed in Sanity as `redirect` documents and applied in `next.config` `redirects()` or `proxy.ts`. Note that **Next 16 renamed middleware to "proxy"**: read `node_modules/next/dist/docs/app/getting-started/proxy.md` first).

```
/                              Home
/about                         Story, mission, vision, values, leadership
/about/team                    Hope Dealers (team + coordinators + board)   [could stay a section of /about; decide in design]
/impact                        Live stats + annual impact report(s) + stories/testimonials
/programs                      All programmes (filter ?category=)
/programs/[slug]               Programme detail
/campaigns/[slug]              Campaign detail + donate
/give                          Ways to give + all active campaigns
/donate                        General donation (defaults to "Where most needed"; ?campaign=slug preselects)
/donate/thank-you              Post-checkout confirmation (reads the Stripe session)
/donor                         Donor portal entry (email magic link → Stripe Customer Portal)
/get-involved/volunteer        Volunteer info + working application form
/get-involved/partner          Partner / corporate / product donations + form
/careers                       Roles list
/careers/[slug]                Role detail + application form
/events                        Upcoming + past
/events/[slug]                 Event detail
/news                          Blog index (filter ?category=)
/news/[slug]                   Article
/gallery                       Albums
/gallery/[slug]                Album (optional, if the client wants more than one photo per tile)
/contact                       Contact + working form
/privacy, /terms, /donation-policy   NEW legal pages (required by the donation terms checkbox and by Stripe)
/studio                        Embedded Sanity Studio (auth-protected)
```

Main nav proposal: **About ▾ (About, Team, Impact)**, **Our Work ▾ (Programs, Events, Gallery)**, **Get Involved ▾ (Volunteer, Partner, Careers)**, **News**, **Contact**, plus a persistent **Donate** button. The nav itself is editable in Sanity (`siteSettings.mainNav`).

---

## 7. Sanity content model (field level, grounded in what exists)

Conventions: every routable document has `slug` and `seo` (title, description, ogImage, noIndex). Images use hotspot/crop with **required alt text**. Rich text is Portable Text with a constrained set of blocks.

### Singletons

| Doc | Fields |
|---|---|
| `siteSettings` | orgName, tagline ("Feeding the body, soul, and spirit."), logos (light/dark), mainNav[] (label, link, children[]), footerColumns[], primaryCta, contact {emails[] with label, phones[] with label/country, address, mapEmbed}, socials[], legal {"501(c)(3)" statement, EIN, SCUML no.}, newsletter {heading, provider config}, announcementBar (optional) |
| `impactStats` | stats[] {key, label, value, suffix (e.g. "+"), icon, asOfDate, sourceNote, showOn[] (home/about/impact/programs)} |
| `homePage` | hero slides[] {image, heading, subheading, cta}, focusAreas[] (ref `focusArea`), whoWeServe {image, badge, body, bullets[]}, featuredCampaign (ref), urgentCampaigns[] (refs or "auto: active"), supporters[] (ref `partner`), testimonials[] (refs), promoBlock {heading, bullets, video, colour, cta}, latestNewsCount |
| `aboutPage` | hero, missionStatement, visionStatement, story (PT), video, coreValues[], leadership[] (ref `person`), testimonials[] |
| `impactPage` | intro, reports[] {year, title, pdf file, cover}, featuredStories[], testimonials[] |
| `givePage` | waysToGive[] {title, body, icon, cta}, offlineGiving {cheque payable to, mailing address, bank/ACH instructions}, faq[] |
| `contactPage`, `careersPage`, `volunteerPage`, `partnerPage`, `galleryPage`, `newsPage`, `eventsPage` | hero + intro + section copy so editors can change headings without code |

### Documents

| Doc | Fields (from the observed templates) |
|---|---|
| `programme` | title, slug, categories[] (ref), status (active/paused/past), summary, heroImage, tickerItems[] {word, subtitle} ×≤4, gallery[] (3+), impactLine, region, problem (PT), solution (PT), ctaHeadline, mission, impactStory, donateBlurb, video (YouTube URL), externalSite (e.g. childrenoftheslum.com), relatedCampaigns[] (ref), order |
| `programmeCategory` | title, slug |
| `focusArea` | title (Healthcare/Skills/Shelter/Food/Education), blurb, icon, link |
| `campaign` | title, slug, status (draft/active/closed/archived), programme (ref), categories[], summary, body (PT), heroImage, gallery[], goalAmount, currency (USD), startDate, endDate (validated ≥ start), suggestedAmounts[] (default 10/25/50/100/250), minAmount (5), allowRecurring (bool), offlineRaisedAdjustment (number, for cheques/cash recorded manually), showProgress (bool), featured (bool), presetAmount (pre-filled on the Payment Link), showDonorWall (bool), **stripeLink {url, id, active, syncedAt}** (read-only and system-written; see §9.8). **"Raised" is not stored here.** It comes from the donations ledger (§9). |
| `post` | title, slug, publishedAt, author (ref person), categories[], excerpt (**required**, fixes the placeholder excerpts), mainImage, body (PT incl. quote, image, YouTube embed), relatedProgrammes[] |
| `postCategory` | title, slug |
| `event` | title, slug, start, end, allDay, timezone, venue {name, city, region, country, geo}, organizer, category, summary, body, image, externalUrl/registrationUrl, relatedProgramme |
| `person` | name, slug, photo, roles[] {title, org unit, current}, groups[] (leadership/board/staff/coordinator/volunteer), bio, country, showOnTeamPage, order |
| `testimonial` | quote, person (ref) **or** freeform name + descriptor (e.g. "Student, Benin Republic"), photo, context (volunteer/beneficiary/partner), approved (bool), featuredOn[] |
| `partner` | name, logo, url, description, tier (organization/corporate), order |
| `galleryAlbum` | title, location, date, programme (ref), coverImage, images[] (with captions), youtubeVideos[] |
| `job` | title, slug, employmentType (part-time/full-time/remote/flexible/intern), location, summary, body (responsibilities, requirements), postedAt, closesAt, status, applyMethod (form/email/external URL) |
| `redirect` | from, to, permanent |
| `legalPage` | title, slug, body, lastUpdated |

**Studio structure:** group the desk into *Website pages* (singletons), *Our work* (programmes, campaigns, events, gallery), *Stories* (posts, testimonials), *People & partners*, *Careers*, *Settings* (site settings, impact stats, redirects). Add a "Campaigns ▸ Active / Ended" filtered list and document actions that warn when publishing a campaign whose `endDate` has passed.

**Editorial features:**
- Draft/publish
- **Visual Editing / Presentation tool** with Next.js Draft Mode (see `node_modules/next/dist/docs/app/guides/draft-mode.md`)
- On-publish revalidation via a Sanity webhook to a Next route handler that calls `revalidateTag`. Read `how-revalidation-works.md` and the caching / Cache Components docs first, because Next 16 caching differs from older versions.
- Scheduled publishing (plan-dependent)
- Roles: Administrator, Editor

---

## 8. Phased build plan: easiest → hardest

Each phase ends in something deployable and reviewable. Every page task names its **source** (URL + screenshot), the **Sanity types** it needs and its **acceptance criteria**. Before writing code in any phase, read the relevant guide in `node_modules/next/dist/docs/` (per `AGENTS.md`).

### Phase 0: Decisions and foundations (no visible pages)

- Client sign-off on: open questions (§10), the sitemap (§6) and the canonical impact numbers (§5.1).
- Repo setup:
  - Sanity project with the Studio embedded at `/studio`, datasets `production` + `development`
  - Typed GROQ via Sanity TypeGen
  - `next/image` with the Sanity image loader
  - Env management
  - Vercel project with preview deploys
- Design system:
  - Tailwind 4 tokens from the brand palette (§2) and Manrope/Inter via `next/font`
  - Core components: Button (primary red, secondary teal, the "heart" donate button), Container, Section heading ("eyebrow + title" pattern used everywhere: e.g. "We are Hope Dealers ——" / "What we do"), Card, Stat, ProgressBar, Badge, Carousel (accessible, no autoplay by default), VideoModal (YouTube nocookie), Lightbox, Breadcrumb, PageHero (the teal image banner + breadcrumb used on all inner pages)
- **Acceptance:** Studio deploys and is login-protected; a sample `siteSettings` edit shows up on the preview deploy.

### Phase 1: Global shell + trivial pages (easiest)

| Item | Source | Sanity | Acceptance |
|---|---|---|---|
| Header: top bar, desktop dropdown nav, Donate CTA, mobile drawer, search (optional) | every page; `screenshots-mobile/home.jpg` | `siteSettings` | Keyboard-navigable dropdowns; mobile menu traps focus; no CLS |
| Footer + newsletter strip | home screenshot (bottom) | `siteSettings` | Correct "501(c)(3)" text; current year automatic |
| 404 page | `screenshots/this-page-does-not-exist.jpg` | — | Branded, links to Programs/Donate |
| Legal pages: `/privacy`, `/terms`, `/donation-policy` | **new** (client/lawyer supplies copy) | `legalPage` | Linked from footer and the donation form |
| Redirect engine | §4.3 table | `redirect` | All old URLs in `sitemap-urls.txt` resolve with 301/410 (automated test) |

### Phase 2: Simple, mostly static pages

Order chosen by complexity:

1. **Contact** (`/contact`): details, Google Map embed, socials. The form is built in Phase 5; until then it shows a mailto fallback.
2. **Gallery** (`/gallery`): album grid + accessible lightbox; 9 albums migrated.
3. **Careers** (`/careers`, `/careers/[slug]`): job cards (type badge, location), detail page; applications via mailto until Phase 5.
4. **Impact** (`/impact`): stats from `impactStats`, report download(s) (PDF from client), stories and testimonials, the 4 action tiles (Support/Pray/Volunteer/Donate).
5. **About** (`/about` [+ `/about/team`]): mission, vision, story, video, stats, core values, leadership carousel, testimonials.
6. **Volunteer** (`/get-involved/volunteer`) and **Partner** (`/get-involved/partner`): copy from Volunteers and the "ways to give" content.

**Acceptance:** content matches the client-approved copy (not the inconsistent live copy); Lighthouse ≥ 95 on performance, accessibility, best practices and SEO; every image has alt text.

### Phase 3: Collection templates (list + detail)

1. **News** (`/news`, `/news/[slug]`): index with category filter + pagination; article template with Portable Text, share links, related posts, donate CTA. Migrate 4 posts (convert HTML to Portable Text; rewrite excerpts).
2. **Programmes** (`/programs`, `/programs/[slug]`): filterable grid (all 9 programmes, or whichever the client approves); detail page reproducing the observed template (ticker, info bar, problem/solution, mission/story/donate items, video, gallery, related campaigns, programme carousel). **Drop the "LIVE PREVIEW" button.**
3. **Events** (`/events`, `/events/[slug]`): upcoming/past split computed at request time (timezone-aware); detail with date range, venue, map link (no API key needed for a link), "Add to calendar" (.ics route handler), registration link. Migrate 5 events (fix the Lorem and `example.com` fields).
4. **Team / people**: person cards reused on About, Volunteer and Impact.

**Acceptance:** adding a programme, post or event in Studio makes it appear on lists and detail pages after publish (on-demand revalidation) with no deploy.

### Phase 4: Home page

Built after Phases 2–3 because it aggregates them:
- Hero (single image or a lightweight slider; no Slider Revolution)
- Stats (from `impactStats`)
- Focus areas, Who We Serve
- Featured campaign card + quick-donate block (Phase 4 links to `/donate?campaign=…`; Phase 7 makes it a real amount picker)
- Urgent causes (active campaigns only, auto-hiding ended ones)
- Supporters logo strip, testimonials
- HopeFull promo block (editable: colour, copy, video)
- Programme carousel, latest 3 news, newsletter

**Acceptance:** above-the-fold LCP < 2.5 s on mobile (4G), zero hard-coded copy, no ended campaigns visible.

### Phase 5: Forms and email (medium)

| Form | Fields | Delivery |
|---|---|---|
| Contact | name, email, phone (opt), topic (General / Donations / Partner / Volunteer / Hope Tour / Media), message | Email to hello@ (topic routing configurable in Sanity), autoresponder |
| Volunteer application | name, email, phone, country/state, areas of interest, availability, how did you hear, consent | Email to volunteer@ + optional storage |
| Partner / product donation | org name, contact, type (civic/school/corporate/church/other), message | Email |
| Job application | role (prefilled), name, email, CV upload, cover note | Email with attachment, or an external ATS / Google Form if preferred |
| Newsletter | email (+ first name optional) | Provider TBD: Mailchimp / Brevo / Kit (**needs admin:** find out where the current Elementor form sends signups and export the existing subscribers) |

Implementation: Server Actions (read `docs/app/guides/forms.md` + `mutating-data.md`), schema validation, honeypot + Cloudflare Turnstile, rate limiting, a transactional email provider (e.g. Resend/Postmark). Submissions are optionally also written to Sanity as `formSubmission` documents (private dataset) or to a small DB, so nothing depends on email alone.

**Acceptance:** each form delivers within 1 minute, spam is blocked, there's an accessible error/success state, and nothing fails silently.

### Phase 6: Campaigns and the Give hub (read-only fundraising)

- `/give` (ways to give, offline/cheque/ACH instructions, active campaigns), `/campaigns/[slug]` (story, gallery, goal, progress, share, related).
- Progress data starts as a **read-only Stripe aggregation** (sum of succeeded PaymentIntents with `metadata.campaign = slug`, plus `offlineRaisedAdjustment`), cached and revalidated by webhook in Phase 7.
- **Naira giving ships here, not in Phase 7.** BridgePay needs no keys and no webhook on our side: each campaign stores its BridgePay pay-link token, and the campaign page embeds BridgePay's widget (`/pay/<token>/embed`), which shows the naira progress and its own Pay now button (see §9.7).
- Decide with the client whether historical GiveWP totals are carried over as an "opening balance" adjustment.
- The Donate buttons still point to the **existing GiveWP form URLs** until Phase 7 ships. This lets the rest of the site launch **without waiting on payments** if needed (see the cutover option in §9.6).

### Phase 7: Donations (hardest; built last)

Covered in detail in §9.

### Phase 8: Migration, SEO, QA and launch

- **Content migration:** a script (Sanity migration tooling) reads the crawl JSON + WP REST API, then creates documents. Images are downloaded at original resolution from `/wp-content/uploads`, renamed meaningfully, and given alt text (written by hand or reviewed, not auto-generated). Copy goes through client review using the §5.1 inconsistency list.
- **SEO:**
  - per-page metadata via the `generateMetadata` API + Sanity `seo` fields, with sensible defaults
  - OG images (static, or generated with `ImageResponse`)
  - `sitemap.ts`, `robots.ts`, canonical URLs
  - JSON-LD: `NGO`/`NonprofitOrganization` with EIN, `Event`, `Article`, `BreadcrumbList`, `DonateAction` (see `docs/app/guides/json-ld.md`)
  - Search Console verification and sitemap submission
  - 301 map tested
- **Analytics:** privacy-friendly analytics (e.g. Vercel Analytics / Plausible), plus donation funnel events.
- **QA:**
  - responsive (360 / 768 / 1024 / 1440)
  - cross-browser
  - WCAG 2.2 AA (keyboard, contrast; the current grey `#768385` body text on white is 3.9:1, **below the AA minimum of 4.5:1**, so darken it)
  - Lighthouse budgets, broken-link crawl, form tests, the payment test matrix (§9.5)
- **Launch:**
  - DNS cutover with a low TTL
  - keep the WP site read-only on a subdomain for 30–60 days (for GiveWP data export and reference)
  - disable GiveWP gateways after cutover so no money lands in two systems
- **Handover:** Studio training (recorded), an editor guide (how to add a campaign, end a campaign, post news, update stats, add a redirect), and a runbook for payments.

---

## 9. Donations: architecture and plan (Phase 7)

### 9.1 What exists today (verified)

- GiveWP 4.20, live mode, USD. Levels $10/25/50/100/250 + custom, min $5.
- **Stripe**, already connected and live: both card-on-page (Stripe Elements) and Stripe Checkout gateways.
- **PayPal Standard** and **PayPal Donations (Commerce)**.
- **Offline**: default selection, placeholder instructions, plus "make checks payable to Bread of Hope".
- Donor fields: first and last name, email, company donation (yes/no + company name), anonymous, comment, agree to terms.
- **No recurring.**
- Donor Dashboard: GiveWP's email-verified portal.
- Confirmation and failed pages exist (some contain Lorem).

### 9.2 Target experience

1. **Donate page / campaign page form:**
   - frequency toggle (**One-time | Monthly**, defaulting to whatever the client prefers; monthly is the main reason for this work)
   - amount chips from the campaign (custom amount with min $5)
   - designation (Where most needed / specific campaign)
   - "Cover the processing fee" (optional), dedication / "in honour of" (optional, Phase 7b), anonymous toggle, company name, comment
2. **Stripe Checkout (hosted)** for card, Apple Pay / Google Pay, **ACH bank debit** (cheaper for large gifts) and Link.
   - Hosted Checkout keeps PCI scope minimal (SAQ-A) and handles 3DS/SCA.
   - Monthly gifts use Checkout `mode: subscription` with a dynamically priced recurring Price per amount.
3. **PayPal** (optional second button) via PayPal Checkout/Donate SDK. Recommended only if analytics or the client show real PayPal usage (check the PayPal dashboard for volume). Every extra rail adds QA and reconciliation work.
4. **Thank-you page** (`/donate/thank-you?session_id=…`):
   - shows the amount, campaign and a "share" prompt
   - **never** marks a donation as paid on its own; it only reads what the webhook recorded (or retrieves the Session server-side for display)
5. **Receipts:**
   - Stripe's own email receipt as the baseline, or a custom **tax receipt** email: org name, EIN 88-0791190, "no goods or services were provided in exchange", date and amount
   - an annual giving statement (Phase 7b)
6. **Donor self-service:** `/donor` sends a magic link and opens the **Stripe Customer Portal** (update card, cancel or change a monthly gift, download receipts). This replaces the GiveWP dashboard with no custom account system.
7. **Shareable campaign links (GoFundMe-style):** every active campaign automatically gets its own Stripe Payment Link and QR code for WhatsApp, email, flyers and events. Every campaign page shows raised / goal, donor count, days left and a recent-donors wall. See §9.8.
8. **Offline giving:** cheque and bank instructions on `/give`, editable in Sanity. Staff record offline gifts as campaign adjustments, or through a tiny Studio form that writes to the ledger.

### 9.3 System design

```
Browser ──(POST amount, freq, campaign)──▶ Next Server Action / route handler
   validate (zod) · look up campaign in Sanity (must be active) · create Stripe Checkout Session
   metadata: campaign_slug, designation, anonymous, dedication, source page
   ◀── redirect URL ──
Browser ──▶ Stripe Checkout (hosted) ──▶ success_url /donate/thank-you?session_id=…
Stripe ──(signed webhook)──▶ /api/webhooks/stripe   (route handler, raw body, signature verified)
   events: checkout.session.completed, checkout.session.async_payment_succeeded/failed (ACH),
           invoice.paid (monthly renewals), charge.refunded, charge.dispute.created,
           customer.subscription.updated/deleted
   → idempotent upsert into the donations ledger (keyed by Stripe object id)
   → revalidateTag('campaign:<slug>')  → progress bars update
   → send receipt email
```

- **Ledger (decided 2026-12-09): a private Sanity dataset `donations`**, written only by the webhook, the link sync and the import script; ids contain a dot so they're never public. Built in `src/lib/donations/` (see docs/DONATIONS-RUNBOOK.md). The original options follow for the record.
- **Ledger choice (original):** Stripe already is the source of truth for money. Recommended: a small Postgres table (Vercel Postgres / Neon / Supabase), e.g. `donations(id, stripe_id unique, type, status, amount, currency, campaign_slug, source, payment_link_id, donor_email, display_name, show_on_wall, anonymous, created_at, refunded_amount)` plus `campaign_payment_links(campaign_slug, payment_link_id, url, active, created_at, deactivated_at)`, written only by the webhook and the link sync (§9.8). It allows fast campaign totals, CSV export for the treasurer and decoupling from Stripe API rate limits. **Do not use Sanity as the payment ledger** (agreeing with the earlier plan). Sanity stays editorial only.
- **Minimal alternative** (lower cost): no DB. Compute totals from the Stripe Search API, cached for a few minutes. This works at Bread of Hope's current volume but is weaker for reporting. Choose with the client.
- **Security:**
  - secret keys only on the server
  - webhook signature verification and an idempotency table
  - amount and campaign are validated server-side from Sanity (never trusted from the client)
  - rate limiting + Turnstile on session creation (to stop card-testing attacks)
  - CSP that allows only Stripe domains (`docs/app/guides/content-security-policy.md`)
  - **Stripe.js is not loaded sitewide** (today it loads on every page)

### 9.4 Data migration from GiveWP (needs admin)

- Export donors and donations (GiveWP ➜ Tools ➜ Export CSV) for the historical record and the opening totals.
- Confirm there are **no active subscriptions** in Stripe or PayPal tied to GiveWP. The add-on isn't active, so there likely are none, but **verify in the Stripe dashboard**. If any exist, plan to move them into Stripe Billing customers under the new metadata.
- Keep the **same Stripe account** (the live one GiveWP uses) so payout bank details, statement descriptor, Radar rules and donor card history all carry over. Create a new restricted API key and webhook endpoint for the Next app.

### 9.5 Payment test matrix (must pass before launch)

| Case | Card/bank | Expected |
|---|---|---|
| One-time card success | 4242… | Ledger "succeeded", receipt sent, campaign total up, thank-you shows the amount |
| 3DS challenge | 4000 0027 6000 3184 | Completes after challenge |
| Declined | 4000 0000 0000 0002 | Stays on Checkout with an error; nothing recorded |
| Monthly subscription | 4242… | Subscription created; first invoice recorded; second renewal (test clock) recorded |
| ACH pending → success / failure | Stripe test bank | "pending" first, then "succeeded" or "failed"; the total counts only succeeded payments |
| Refund (full / partial) | Dashboard | Ledger updated; total reduced |
| Dispute | 4000 0000 0000 0259 | Flagged; admin email |
| Webhook replay / duplicate | CLI resend | No double counting |
| Closed campaign | — | Form disabled; server rejects the session |
| Bot / card-testing burst | — | Rate limit + Turnstile block |
| Donor portal | — | Magic link → portal → cancel the subscription → webhook updates the status |
| Payment Link gift | 4242… via the campaign's link | Recorded with `source=payment_link` under the right campaign; total and donor wall update |
| Payment Link, anonymous | Leave the display-name field blank | Counted in the total; shown as "Anonymous" on the wall |
| Campaign closed | — | Link sync deactivates the link; opening the old link shows Stripe's "no longer active" page |
| Link sync re-run | Run the sync twice | No duplicate Products or Links |
| Amount settings changed | Change the min/preset amount | New link created, old one deactivated, history kept |

### 9.6 Cutover options

- **A (recommended):** launch the new site with Phase 7 complete. Turn off GiveWP gateways at DNS cutover.
- **B (if payments slip):** launch Phases 1–6. Donate buttons deep-link to the old GiveWP forms on a subdomain (e.g. `give.breadhopelife.org`) until Phase 7 ships. This needs the WP site kept alive and themed acceptably, and it's slightly worse for donor trust. It is a contingency only.

### 9.7 Naira giving through BridgePay (decided 2026-12-09)

**Decision:** Stripe takes global gifts (USD and other currencies). **BridgePay** (bridgepay.com.ng) takes naira. Bread of Hope already has a BridgePay Business account. This replaces the earlier Paystack/Flutterwave idea. Full BridgePay spec: [`PAY_LINKS_AND_WIDGET_GUIDE.md`](PAY_LINKS_AND_WIDGET_GUIDE.md).

**How BridgePay works (summary):**

- In the BridgePay Business app each organisation has **purposes** (buckets). Staff create one purpose per campaign and tap **Share link**. That returns (and always re-returns) a public pay link `https://bridgepay.com.ng/pay/<token>` (22-character token) and a narration code such as `BP-7K2QXM`.
- **Paying through the link** happens entirely on BridgePay's page, in one of two ways:
  - *Static account + code (always on):* all purposes share one account number. The payer puts the code in the transfer narration and the credit is matched to the purpose. Matching ignores case, hyphens and spaces. A transfer **without** the code lands in the General purpose, not the campaign.
  - *One-time account (feature flag):* the payer enters an amount and gets a SafeHaven account valid for 30 minutes for that exact total. The payer pays a 1.7% fee on top (minimum ₦10, maximum ₦200), and Bread of Hope receives the full amount.
- **Public, no-login endpoints** (on BridgePay's API host):
  - `GET /pay-links/:token` returns the organisation, purpose name, account details and code, and never balances. Rate limit: 30 per minute per IP.
  - `GET /pay-links/:token/progress` returns `raised_kobo`, `contributors`, `target_kobo`, `percent`, `ends_at` and `pay_url`. Rate limit: 60 per minute per IP. It returns **404 until an owner or admin turns progress on** for that purpose in the app ("Website embed").
  - Every "unusable" case gets the same 404: an invalid token, an unknown token, a deleted purpose, an inactive merchant.
- **Totals:** `raised` is the lifetime sum of what payers sent, before fees and with withdrawals not subtracted. That's the right figure for campaign progress. Donor names are never exposed, only a count.
- **Widget:** an iframe card at `/pay/<token>/embed` shows the purpose name, raised / target with a progress bar, contributors, days left and a **Pay now** button. Pay now opens the pay page in a new tab, so payment never happens inside our page. The card refreshes itself every 60 s while visible. **This is what we use** (decided 2026-12-09).
- **No webhooks to us** and **no API keys**. The integration is read-only: link out, then read progress.

**How the site uses it (decided 2026-12-09): the widget, not our own figures**

The widget already has everything a campaign page needs for naira: the campaign detail, the progress and the pay button. So we embed it rather than linking out or reading the API ourselves.

```
campaign content ── bridgepayEmbed: "<iframe src=…/pay/<token>/embed …>"   (what staff copy from the BridgePay Business app; Sanity field from Phase 8)
        │   we never inject the pasted HTML: parse out the src, require host bridgepay.com.ng and path /pay/<22-char token>/embed,
        │   keep only the token (a plain pay link or embed URL is accepted too), and render our own iframe from it
        │
        └─ campaign page, "Give in naira" block:
             <iframe src="https://bridgepay.com.ng/pay/<token>/embed"
                     title="Give in naira through BridgePay" width="100%" height="360"
                     style="border:0;max-width:480px" loading="lazy">
```

- **Styling (built in Phase 6):** the site adds Bread of Hope's styling to every widget by default (`bridgepayTheme` in `src/lib/bridgepay.ts`; per-campaign `bridgepayMatchStyle`). BridgePay supports styling through query parameters on the embed URL (`accent`, `bg`, `text`, `muted`, `border`, `track`, `radius`, `button_radius`, `font`, `button`, `theme`; guide §8a). Invalid values are ignored, so a URL can't inject CSS.
- **"Match widget with Bread of Hope style" (Phase 8, Studio):** a checkbox directly under the "BridgePay embed code" field, **on by default**. Editors aren't expected to know iframe code, so they only paste and tick. When ticked, the site appends Bread of Hope's styling to the widget URL it builds from the pasted code (the paste itself is never edited). It uses BridgePay's style tokens (guide §8a), filled from our existing design tokens through one `bridgepayTheme` map: `accent=d02b1a` (red-strong: button + progress bar; white button text passes AA), `bg=ffffff`, `text=144047` (pine), `muted=55656a`, `track=f1f6f7` (mist), `border=dde8ea` (line), `radius=0` (square cards, like ours), `button_radius=full` (pill, like our buttons), `font=manrope`, `button=donate`. When unticked, BridgePay's default card shows. Studio previews the widget live under the checkbox. Brand colour changes happen in one place and every campaign follows.
- **Pasted code is never trusted as HTML.** We extract and validate the token (`/^[A-Za-z0-9_-]{22}$/`, host `bridgepay.com.ng`) and build the iframe ourselves, so a bad paste can't put arbitrary code on the site. If the paste can't be read, the block is hidden (and Studio shows a validation error from Phase 8). The block only shows on **active** campaigns.
- **Host:** the Business app issues `https://app.bridgepay.com.ng/pay/<token>/embed` (the bare `bridgepay.com.ng/pay/…` returns 404). The parser accepts `app.`, bare and `www.` hosts and keeps the one pasted.
- **CSP:** allow `frame-src https://app.bridgepay.com.ng https://bridgepay.com.ng`.
- **Height:** 360 px by default, as BridgePay's snippet. The card also posts its real height (`bridgepay:embed:height`). Built in Phase 6: our own listener (checks the sender is the widget's BridgePay origin and resizes only that iframe) instead of loading BridgePay's `embed.js`, so no third-party script runs on our pages.
- **Progress switched off in the app:** the widget shows just the name and Pay now. That's fine, but staff should switch progress on under "Website embed" so the figures show.
- **Separate from the dollar figures:** the naira progress lives inside the widget. Our own raised / goal / donor count is Stripe + offline gifts. Whether naira should also count toward the dollar bar is a **Phase 7 decision** (it needs an exchange rate and server-side reading of BridgePay's progress endpoint; see P7 decisions in todo.md).
- **Closed campaigns:** we hide the widget. Staff should also archive the purpose in BridgePay (a deleted purpose makes the link 404 everywhere).
- **Donor wall:** naira donors aren't named (BridgePay exposes no names).
- **Receipts:** BridgePay sends its own transfer receipt. US tax receipts apply only to the Stripe side.
- **QR codes:** the campaign-page QR (P6.7) reaches the widget too.
- **Staff setup per campaign:** in the BridgePay Business app, create the purpose → **Website embed** → switch progress on (optionally a naira target and number of days) → save → **Copy embed code** → paste it into the campaign's "BridgePay embed code" field.

### 9.8 Per-campaign Payment Links and GoFundMe-style tracking

**Question asked:** when staff create a new campaign, can it get its own payment link so inflow is tracked per campaign? **Yes.** Stripe has no concept of a "campaign", so tracking works by **labelling every payment with the campaign slug** (Stripe metadata) and adding them up in our ledger. There are two ways to give, and both carry the same label, so they roll up into one total:

| | Site donate form (Checkout Session, §9.2) | Campaign Payment Link |
|---|---|---|
| Where | On `/donate` and campaign pages | A `buy.stripe.com/…` URL + QR code shared anywhere |
| Per-campaign setup | None; the session is created on demand | One link per campaign, created automatically |
| Monthly giving | ✅ | ❌ (custom-amount links are one-time only) |
| Design control | Our form, then Stripe's hosted page | Stripe's hosted page only |
| Best for | Website visitors | WhatsApp, email, social, flyers, events |

**Lifecycle (automated; staff never touch the Stripe dashboard):**

```
Campaign becomes active ──▶ syncCampaignPaymentLinks()
   create Product (campaign title) + Price (customer chooses amount, min $5, preset)
   create Payment Link: metadata.campaign_slug, payment_intent_data.metadata.campaign_slug,
                        source=payment_link, custom field "Name for donor wall (blank = anonymous)",
                        after_completion → /donate/thank-you?session_id={CHECKOUT_SESSION_ID}
   store in campaign_payment_links; (Phase 8+) write stripeLink back to the Sanity doc
Donation via link ──▶ checkout.session.completed webhook (same handler as §9.3)
   attribute by metadata.campaign_slug (fallback: payment_link id lookup) → ledger → revalidateTag
Campaign closed / archived / past endDate ──▶ link deactivated (active: false)
Amount settings changed ──▶ new link, old one deactivated (history kept)
```

- **Trigger:** before Sanity, the sync runs as a script and on deploy. With Sanity, it runs from a webhook on `campaign` publish/unpublish. The sync is idempotent, so running it twice changes nothing.
- **Campaign page (GoFundMe-style):** raised / goal / %, donor count, days left, recent donors ("Ada O. · $50 · 2 h ago"; blank name shows as "Anonymous"), share buttons, QR code. Whether amounts appear on the wall is a client decision (§10 Q17).
- **Staff tools:** a Studio panel per campaign with the link, a copy button, a downloadable branded QR code, live totals and a CSV export. Before Sanity, the script prints the links and writes the QR files instead.
- **Why not links only:** Payment Links can't do monthly giving with a donor-chosen amount, and they offer less control over the experience. They're a distribution channel, not a replacement for the site form.

---

## 10. Open questions for the client (blocking items in **bold**)

1. **Canonical impact numbers** for every stat in §5.1, with an as-of date. Is there a 2023 (or later) **Impact Report PDF**?
2. **Monthly giving:** confirm it's wanted (the site already promises it). Preferred default frequency?
3. ~~**Payment rails**~~ — decided 2026-12-09: Stripe (global) + BridgePay (naira), see §9.7. Still open: PayPal yes/no; and, for Phase 7, should naira count toward the dollar progress bar (needs a set exchange rate)?
4. **Admin access:** WP admin (GiveWP export, newsletter destination, any un-crawled drafts), the Stripe dashboard (subscriptions, webhooks, payout entity), the PayPal account, hosting/DNS registrar.
5. Which **programmes** are current? (InnovateX page is empty; 3 programmes are hidden from the grid.) Which **campaigns** are open, and what are their end dates? Are the 2024 Summer and 2025 Hope Tour campaigns closed?
6. Team list: current people, titles and photos. Who should be public? Is there a board list?
7. Testimonials: approve the canonical wording and attribution, and confirm consent, especially for minors' photos (there are many photos of children; we need a safeguarding/consent policy for imagery).
8. Careers: are these roles still open? How should people apply?
9. **Shop:** drop it, or is a merch shop wanted? (It would be a separate scope; Shopify Lite / Stripe Payment Links are simpler than a custom cart.)
10. **Taste of Hope**: what is it (event? fundraiser?) and should it exist?
11. Newsletter provider, and the existing subscriber list.
12. Legal copy for the Privacy, Terms and Donation/Refund policy pages, and the receipt wording (tax-deductibility statement).
13. Hope Tour has its own site (`tour.breadhopelife.org`) and Children of the Slum links to `childrenoftheslum.com`. Are these in scope or link-outs?
14. Who edits the site, and how many Sanity seats are needed?
15. Video: keep YouTube embeds (privacy-enhanced mode), or host some videos?
16. Should the QR codes on printed or shared material open the Stripe Payment Link (fastest checkout, one-time only) or the campaign page (supports monthly giving)?
17. Donor wall: show donor names? Show amounts? Should donors opt in, or opt out by leaving their name blank?

---

## 11. Risks and scope notes

- **Content clean-up is real work.** Copy contradictions, missing PDFs, missing alt text and stale campaigns all need client decisions. Budget time for a content review round (the earlier plan assumed "most existing content can be reused", which is only partly true).
- **Payments** depend on account access and on the client deciding between Stripe and PayPal. Phase 6/Option B means the site launch doesn't have to wait on them.
- **Recurring giving, ACH and the donor portal** were not in the current site. They're new functionality (but low effort with Stripe-hosted components).
- **Images of children:** safeguarding and consent obligations; strip EXIF/GPS on upload.
- **Next.js 16 differences:** proxy instead of middleware, Cache Components and new revalidation semantics. Follow the bundled docs, not habits from older versions.
- **Old host stability:** take the final content and media export **early**. The host timed out under light load during this audit.

---

## 12. Suggested order of work (summary)

| # | Phase | Difficulty | Depends on |
|---|---|---|---|
| 0 | Decisions, Sanity + Next foundations, design tokens and components | ●○○○○ | Client answers on §10 items 1, 5, 14 |
| 1 | Header, footer, 404, legal pages, redirects | ●○○○○ | 0 |
| 2 | Contact, Gallery, Careers, Impact, About, Volunteer/Partner | ●●○○○ | 1 |
| 3 | News, Programmes, Events, People (list + detail) | ●●●○○ | 2 |
| 4 | Home | ●●●○○ | 3 |
| 5 | Forms + email + newsletter | ●●●○○ | 1 (can run in parallel with 3–4) |
| 6 | Give hub + campaign pages (read-only progress) + naira giving via BridgePay links | ●●●●○ | 3, BridgePay pay links for each campaign |
| 7 | Donations: Checkout, monthly, ACH, webhooks, ledger, receipts, donor portal, per-campaign Payment Links + QR + donor wall (+ PayPal option) | ●●●●● | 6, Stripe admin, legal copy |
| 8 | Migration, SEO, QA, launch, training | ●●●○○ | all |
