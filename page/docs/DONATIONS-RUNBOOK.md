# Donations runbook (Phase 7)

How online giving works, how to set it up, and what staff do day to day.
Design: REBUILD-PLAN §9. Settings: `.env.example`.

## How it works

```
Donate form (campaign page or /donate)
  └─ Server Action: checks campaign is live, amount ≥ minimum and ≤ max,
     policy agreed, rate limit + Turnstile; computes the fee top-up
     └─ Stripe Checkout (hosted): card, Apple Pay, Google Pay, Link, US bank
        └─ success → /donate/thank-you (reads only)   cancel → /donate/cancelled

Stripe ──signed webhook──▶ /api/webhooks/stripe ──▶ ledger (private Sanity dataset)
                                                └─▶ refresh that campaign's figures

Campaign payment links (card-only QR): created/updated/switched off when a
campaign is published in the Studio (publish webhook → /api/sanity/webhook),
or for all campaigns with `bun run stripe:sync-links` (or POST
/api/donations/sync-links). Shown in the campaign's Donations tab.
Naira: BridgePay widget on each campaign page (separate; see §9.7).
```

- **Payment links are capped at $10,000 a gift** (Stripe's limit for "donor
  chooses the amount" links). The website form allows up to `DONATIONS_MAX_AMOUNT`.

- **Only the webhook records money.** The thank-you page never marks anything paid.
- **Records are keyed by Stripe ids** and never downgrade (a late "pending"
  can't undo "succeeded"), so Stripe's retries and duplicates are harmless.
- **Totals** = succeeded gifts − refunds (ledger) + the campaign's
  `offlineRaisedAdjustment` (cheques, cash, BridgePay if desired).
- **Monthly gifts**: Stripe subscriptions; every paid invoice is a gift.
- **Receipts**: Stripe's own emails for now (decided 2026-12-09).

## One-time setup

### 1. Stripe (the account GiveWP already uses)

1. **Branding** (Settings → Branding): logo, brand colour `#d02b1a`, accent `#144047`.
2. **Payment methods** (Settings → Payment methods): cards, Apple Pay, Google Pay,
   Link, **US bank account (ACH)**.
3. **Emails** (Settings → Customer emails): turn on "Successful payments" and
   "Refunds". Add the tax wording to the receipt footer (Settings → Public details →
   or the email settings): *"Bread of Hope Inc. is a 501(c)(3) nonprofit, EIN
   88-0791190. No goods or services were provided in exchange for this
   contribution."* (final wording: Bread of Hope / counsel).
4. **Monthly donors**: there are no donor sign-ins. `/donor` asks donors to email
   us; staff change or cancel the subscription in Stripe (Customers → the donor →
   Subscriptions) and resend receipts from there.
5. **API key**: Developers → API keys. Prefer a **restricted key** with write access
   to Checkout Sessions, Customers, Products, Prices, Payment Links, and read
   access to Invoices / Invoice Payments / Charges. → `STRIPE_SECRET_KEY`.
6. **Webhook endpoint** (Developers → Webhooks → Add endpoint):
   `https://breadhopelife.org/api/webhooks/stripe`, events:
   `checkout.session.completed`, `checkout.session.async_payment_succeeded`,
   `checkout.session.async_payment_failed`, `invoice.paid`, `charge.refunded`,
   `charge.dispute.created`, `customer.subscription.updated`,
   `customer.subscription.deleted`. Signing secret → `STRIPE_WEBHOOK_SECRET`.
7. If approved for Stripe's nonprofit pricing, set `STRIPE_FEE_PERCENT=2.2`.

Do all of this in **test mode** first, then repeat for live at launch.

### 2. Sanity (the ledger)

1. Create the Sanity project (it's also used for content in Phase 8).
2. Add a dataset named `donations`, visibility **private**.
3. API → Tokens → add a token with **Editor** rights. If the plan allows
   per-dataset roles, limit it to the `donations` dataset. → `SANITY_DONATIONS_TOKEN`.
4. `NEXT_PUBLIC_SANITY_PROJECT_ID` = the project id (`tsc50jyq`), shared with the content client.
5. Keep donor data out of reach of content editors: in Phase 8 the Studio shows
   the website dataset only; donations are viewed through the CSV export (or a
   restricted Studio for admins).

### 2b. Sanity publish webhook (live updates + payment links)

sanity.io/manage → project `tsc50jyq` → API → Webhooks → Create:

- URL: `https://breadhopelife.org/api/sanity/webhook`
- Dataset: `production`; Trigger on: Create, Update, Delete
- Filter: `!(_id in path("drafts.**")) && !(_id in path("versions.**"))`
- Projection: `{_id, _type, "slug": slug.current}`
- HTTP method POST; API version: `v2025-02-19` (the newest Sanity offers for webhooks)
- Secret: the value of `SANITY_REVALIDATE_SECRET`

It refreshes the pages a publish affects and syncs that campaign's Stripe link.
Locally (no public URL) run `bun run stripe:sync-links` after publishing.

### 3. Turnstile (bot check on the donate form)

Cloudflare → Turnstile → add site `breadhopelife.org` → `NEXT_PUBLIC_TURNSTILE_SITE_KEY`
and `TURNSTILE_SECRET_KEY`. In production the form **refuses** to start checkout
without it (fails closed).

The server accepts a token only if Cloudflare says it's valid, it was issued
for the `donate` action, and it came from an allowed hostname. By default the
allowed hostnames are the host of `NEXT_PUBLIC_SITE_URL`, with and without
`www.`. To serve the site on another address too (for example a temporary host
URL), list every host in `TURNSTILE_HOSTNAMES` (comma separated), and add the
same hosts to the widget's domains in Cloudflare.

### 4. Staff token

`DONATIONS_ADMIN_TOKEN`: a long random string (e.g. `openssl rand -hex 32`).
Share it only with the treasurer / admins.

## Day to day

| Task | How |
|---|---|
| **New campaign** | Studio → Campaigns → create, set status **Live**, paste its BridgePay embed code (Naira tab), publish. The Stripe link and QR appear in its **Donations** tab within a minute. |
| **Campaign ended** | Set status **Ended** and publish: the Stripe link switches off. A passed end date closes the website's form by itself, but the Stripe link stays on until the campaign is published again or the link sync runs, so set it to Ended. |
| **Link sync (all campaigns)** | `bun run stripe:sync-links` (prints campaign → link and writes card-only QR codes to `exports/payment-links/`), or `curl -X POST -H "Authorization: Bearer $TOKEN" https://breadhopelife.org/api/donations/sync-links` |
| **Treasurer export** | `https://breadhopelife.org/api/donations/export?campaign=<slug>` (omit `campaign` for everything) with header `Authorization: Bearer <token>`. Opens in Excel / Sheets. |
| **Cheque / cash / naira** | Studio → the campaign → Giving → **Raised offline** (dollars). |
| **Refund** | Refund in the Stripe dashboard. The webhook lowers the total automatically. |
| **Dispute** | Stripe emails you; the record is flagged `disputed` in the export. Respond in Stripe. |
| **Donor wants to cancel / change monthly gift** | Send them to `/donor` (they sign in with their email). |

## The old site's history (P7.12)

**Not migrated: the new site starts fresh** (decided 2026-12-10). Past gifts stay in
GiveWP and in Stripe. Checked on 2026-12-10, the live Stripe account has **no
active monthly subscriptions**, so nothing keeps charging under the old setup.

- To show an old total on a campaign, put it in that campaign's
  `offlineRaisedAdjustment` (dollars) as an opening balance.
- At DNS cutover: turn off GiveWP's payment gateways and delete the old WordPress
  webhook endpoint in Stripe.
- If the history is ever wanted: `bun run donations:import-givewp -- export.csv`
  (dry run, then `--commit`). Don't also keep an opening balance for the same
  campaign, or it counts twice.

## Testing (§9.5)

- Automated: `e2e/donations.spec.ts` signs Stripe-format events locally and checks
  the ledger, totals, duplicates, refunds, out-of-order and bank-debit cases.
- Manual, in Stripe **test mode** with the [Stripe CLI](https://docs.stripe.com/stripe-cli):
  `stripe login` once, then
  `stripe listen --latest --events checkout.session.completed,checkout.session.async_payment_succeeded,checkout.session.async_payment_failed,invoice.paid,charge.refunded,charge.dispute.created,customer.subscription.updated,customer.subscription.deleted --forward-to localhost:3000/api/webhooks/stripe`
  (newer CLIs require `--events`; put the printed `whsec_…` in `.env` and restart the dev server). **`--latest` matters:** without it the CLI
  sends events in the account's default API version (this account: 2020-08-27), whose
  shapes the code doesn't expect (monthly gifts wouldn't be recorded). The same goes
  for dashboard webhook endpoints: pick API version `2026-11-18.endive`. Then give with test cards:
  `4242 4242 4242 4242` (success), `4000 0027 6000 3184` (3-D Secure),
  `4000 0000 0000 0002` (declined), `4000 0000 0000 0259` (dispute), the test
  bank account for ACH, and a monthly gift advanced with a **test clock** to
  check renewals. Then run the link sync twice (second run: all "unchanged").

## Go-live checklist

- [ ] Live Stripe key, webhook endpoint and secret
- [ ] Sanity `donations` dataset private; token set
- [ ] Turnstile keys set
- [ ] `DONATIONS_ADMIN_TOKEN` set and shared with the treasurer
- [ ] `bun run stripe:sync-links` with the live key; QR codes printed from `exports/`
- [ ] GiveWP gateways switched off; old WordPress webhook endpoint deleted in Stripe
- [ ] A real $5 gift end to end, then refunded
