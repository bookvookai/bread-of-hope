# Payment Links + Embeddable Progress Widget: Implementation Guide

Reference implementation: BridgePay (NestJS + Mongoose API, Next.js public pages, Expo merchant app).
Read this as a spec. It covers what to build, how the parts connect, and the rules that keep it safe.

---

## 1. What the feature is

A merchant has **buckets** (called "pockets" for businesses and "purposes" for non-profits). Each bucket can have:

1. **A payment link**: a public page at `https://<site>/pay/<token>` where anyone can pay that bucket without an account or app.
2. **An embeddable widget**: a small card at `https://<site>/pay/<token>/embed` that the merchant puts on their own website in an `<iframe>`. It shows how much has been raised, an optional target with a progress bar, the number of contributors, days left, and a **Pay now** button that opens the payment link in a new tab.

There are two ways to pay through a link:

- **A. Static account + narration code (always available):** the page shows the merchant's one shared bank account plus a short code (`BP-7K2QXM`). The payer types the code in the transfer narration, and the incoming credit is matched to the bucket by that code.
- **B. A one-time virtual account (optional, behind a feature flag):** the payer enters an amount and gets a temporary account number valid for one payment of that exact amount (30 minutes). No narration is needed. The money lands in the platform's own collection account and is forwarded to the merchant automatically.

---

## 2. Components

| Part | Where (BridgePay) | Role |
|---|---|---|
| Token/code helpers | `bridgepay-server/src/app/merchants/purpose-share.ts` | Token and code generation, narration parsing, URLs, percent |
| Share service | `.../services/purpose-share.service.ts` | Create the link, set widget settings, public read and progress |
| Public controller | `.../controllers/pay-links.controller.ts` | Unauthenticated `/pay-links/*` routes |
| Virtual-account payments | `.../services/pay-link-payments.service.ts`, `.../pay-link-payment.ts` | Option B: create, poll, forward, retry, review |
| Narration routing | `.../services/donations.service.ts` (`shareCodesIn`) | Books an incoming credit to the matching bucket |
| Public pay page | `bridgepay-client/app/pay/[token]/page.tsx`, `components/pay-link/*` | Payer UI |
| Widget page | `bridgepay-client/app/pay/[token]/embed/page.tsx`, `EmbedRefresh.tsx` | The iframe card |
| Client fetchers/types | `bridgepay-client/lib/pay-link.ts` | Fetch helpers and fee preview |
| Merchant app | `bridgepay-business/components/purposes/ManagePurposeSheet.tsx`, `PurposeEmbedForm.tsx`, `utils/embed.ts` | "Share link" and "Website embed" |
| API docs | `bridgepay-server/ENDPOINTS.md` → "Merchant Purposes: Share Link" | Full contract |

---

## 3. Data model

Add these fields to the bucket (`Purpose`) schema:

```ts
share_token: string | null      // 22-char base64url, 128 random bits. Unique (partial index: only where set)
share_code: string | null       // "BP-XXXXXX". Unique per merchant (partial index on {merchant_id, share_code})
progress_public: boolean        // default false. The widget shows money only when true
target_kobo: number | null      // optional target, max ₦100bn
target_ends_at: Date | null     // optional end date
```

Store money as integer minor units (kobo) everywhere.

Option B needs a separate `pay_link_payments` collection: `merchant_id, purpose_id, reference ("BPL-<ulid>"), amount_kobo, payer_fee_kobo, status, va_id, va_account_number, expires_at, last_checked_at, session_id (unique), received_kobo, charge_kobo, forward_kobo, platform_kobo, payer_name, forward_reference, forward_attempts, failure_reason, review_actions[]`.
Statuses: `creating → awaiting_payment → received → forwarding → completed`, plus `expired`, `failed`, `needs_review`.

---

## 4. Token and code rules (`purpose-share.ts`)

```ts
const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // no 0/O/1/I/L
newShareToken = () => randomBytes(16).toString('base64url');            // the secret in the URL
isShareToken  = (v) => /^[A-Za-z0-9_-]{22}$/.test(v);                    // reject anything else before hitting the DB
newShareCode  = () => 'BP-' + 6 × CODE_ALPHABET[randomInt(...)];
payLinkUrl(base, token)      = `${base ?? 'https://site/pay'}/${token}`;   // base from env PAY_LINK_BASE_URL
payLinkEmbedUrl(base, token) = `${payLinkUrl(base, token)}/embed`;
progressPercent(raised, target) = target ? Math.floor(raised*100/target) : null; // floor, so 99.9% never shows as done; can exceed 100
```

Narration parsing tolerates the changes banks and payers make: any case, a hyphen, a space, or nothing:
`/(?<![A-Za-z0-9])BP[-\s]?([ALPHABET]{6})(?![A-Za-z0-9])/gi` → normalise to `BP-XXXXXX`. A match is only a candidate. It counts only if a bucket **of that merchant** has that code. A credit with no matching code goes to the default bucket ("General").

---

## 5. API

### Merchant (authenticated)

- `POST /merchant/purposes/:id/share-link` (any staff member). Creates the link **lazily and idempotently**. Use a conditional update `{_id, merchant_id, status: ACTIVE, share_token: null} → $set {share_token, share_code}`, so two devices asking at once get the same link. On a duplicate-key error (11000), draw a new token and code and retry, up to 5 times. Return `409` until the merchant is ACTIVE and has an account number.
  Response: `{ url, embed_url, code, name, organisation_name, account: {number,name,bank}, progress: {enabled,target_kobo,ends_at} }`
- `PUT /merchant/purposes/:id/progress` (OWNER/ADMIN only, because it exposes money publicly). Body `{ enabled, target_kobo|null, ends_at|null }`. All three fields are replaced together, so a missing field clears it. Reject an `ends_at` in the past.

### Public (no auth, rate-limited per IP)

- `GET /pay-links/:token` (30/min) → `{ organisation:{name,logo_url}, kind, name, is_default, account:{number,name,bank}, code, instant_account, instant_fee:{bps,min_kobo,max_kobo} }`. **Never** include balances.
- `GET /pay-links/:token/progress` (60/min) → `{ organisation, kind, name, is_default, contributors, raised_kobo, target_kobo, percent, ends_at, pay_url }`. Returns **404 unless `progress_public`**, the same response as an unknown token.
  - `raised_kobo` and `contributors` come from an aggregate over the bucket's incoming payments (`$sum amount`, `$sum 1`), excluding platform commissions. They are lifetime totals of what payers sent, before fees. Withdrawals are not subtracted, and no names are exposed.
- `POST /pay-links/:token/payments` (6/min, option B) body `{ amount_kobo }` (whole naira, ₦1 to ₦5m) → `{ reference, status:"awaiting", amount_kobo, fee_kobo, total_kobo, account, expires_at, received_at:null }`. Errors: `409` when the feature is off, `429` when the merchant has 200 open payments, `503` when the provider gives no account (the page falls back to option A).
- `GET /pay-links/:token/payments/:reference` (40/min) → the same shape, `status ∈ awaiting|received|expired|failed`. While awaiting, the server asks the provider directly, **at most every 15s per payment**.

**`resolve(token)` is the gate for every public route.** It returns the same `404 "This payment link is not available"` for an invalid token format, an unknown token, a deleted bucket, an inactive merchant, or a merchant with no account number. Because all of these look identical, nobody can probe which tokens exist.

---

## 6. Option B: one-time virtual account flow

1. **Record first**: insert the payment as `creating` with reference `BPL-<ulid>`, `amount_kobo`, and `payer_fee_kobo` before calling the provider. Money must never arrive without a record of whose it is.
2. Create the provider virtual account with: `validFor: 1800s`, `amountControl: 'Fixed'`, `amount: (amount + fee)/100`, `externalReference: reference`, and `settlementAccount: platform collection account`. The provider refused to settle into merchant sub-accounts, so money goes to the platform first. Set the payment to `awaiting`. If this fails, mark the payment `failed` and return 503.
3. **Fee (paid by the payer, on top):** 1.7%, rounded **up** to a whole naira, clamped to ₦10..₦200. The merchant receives `amount` in full. The provider's charge comes out of the fee, and whatever remains is platform revenue.
   ```ts
   fee = clamp(ceil(amount*bps/1_000_000)*100, min, max)   // bps=170
   forward = min(amount, received - providerCharge); platform = (received - charge) - forward
   ```
4. **Detecting the payment.** There are three triggers, and they all call the same idempotent `check(payment)`:
   - the payer's page polling `GET …/payments/:ref`,
   - the provider's webhook. It is unsigned, so treat it only as a prompt to look and never trust its amount,
   - a cron job every minute.

   `check` reads the transfer from the provider API. It accepts the transfer only if it is completed, not reversed, `responseCode 00`, on that exact VA id, and carries **our reference**. It then claims the payment with a conditional update `status ∈ {awaiting, expired} → received`. Exactly one caller wins. `session_id` is unique, so one transfer can never be credited twice.
5. Close the virtual account so it cannot take a second payment.
6. **Forward** to the merchant with an internal transfer `BPL-FWD-<ulid>`. Record the forward **before** requesting it.
   - If it is refused, retry with a **new** reference after 2 min, doubling up to 1 h, 6 attempts in total.
   - If there is no answer, **query the transfer status only. Never resend**, because a resend could pay twice.
   - After 6 refusals or 24 h, set `needs_review` and leave the money in the collection account.
7. Book the credit into the bucket through the normal ledger path. Put the tag `BPP:<purposeId>` in the forward narration so it lands in the right bucket exactly once.
8. Admin tools: list, **retry** (the server checks the last forward's fate first and requires `confirm_not_sent` when that fate is unknown), and **settle by hand** (a note is required, and the action is recorded in `review_actions`).

Feature flags: `PAY_LINK_VIRTUAL_ACCOUNTS_ENABLED="true"` together with `SAFEHAVEN_COLLECTION_ACCOUNT` set. That combination produces `instant_account: true`.

---

## 7. Public pay page (`/pay/[token]`, Next.js server component)

- Fetch `GET /pay-links/:token` with `cache: "no-store"`, so a deleted bucket or suspended merchant stops showing its account immediately. Validate the token with a regex before calling the API.
- Show three states: **gone** ("This payment link is not available… ask for a new link"), **error** ("couldn't load… Nothing has been paid"), and **ok**.
- In the ok state, show the logo (or the initial), "You are paying {org}", and "For: {bucket}" when the bucket is not the default.
  - If `instant_account`, render `<PayByAmount>`. The payer enters an amount, sees the fee preview from `instant_fee` (the server's figure is authoritative), and POSTs. The page then shows the account number and total with copy buttons and a countdown, polls every 5s, and shows received, expired, or failed. It falls back to the static details on 503.
  - Otherwise show the static details: account number (copy), bank, account name, and for a non-default bucket the narration code (copy) with a highlighted instruction to put that code in the narration. Then list the steps.
  - `PayByUssd` builds bank USSD dial strings for payers without a banking app.

---

## 8. The widget (`/pay/[token]/embed`)

**The merchant pastes this snippet** (generated in the app by `utils/embed.ts`):
```html
<iframe src="https://<site>/pay/<token>/embed" title="Payment progress" width="100%" height="360" style="border:0;max-width:480px" loading="lazy"></iframe>
```

The page is a server component:
- `robots: { index: false, follow: false }`.
- Transparent background (`html,body{background:transparent!important}`), so the host site shows around the rounded card. The card has `max-width: 480px`.
- Calls `GET /pay-links/:token/progress`:
  - `ok`: logo and name, **Raised ₦X of ₦Y**, a progress bar (`role="progressbar"`, width capped at 100%, the label shows the real % even above 100), contributors, days left (`ceil`, "Ended" at 0), and **Pay now**.
  - `gone`: progress is off **or** the link is invalid. Then call `GET /pay-links/:token`. If the link is valid, show the name and **Pay now** only, with no figures. If not, show "This payment link is not available."
  - `error`: "We couldn't load this just now."
- **Pay now** is `<a target="_blank" rel="noopener noreferrer" href="/pay/<token>">`. Payment never happens inside someone else's page.
- `EmbedRefresh` (client) calls `router.refresh()` every 60s, **only while `document.visibilityState === "visible"`**.
- A "Secured by <logo>" footer.
- Do **not** set `X-Frame-Options: DENY` or `frame-ancestors 'none'` on `/pay/*/embed`, or the iframe will not render. Keep those headers on every other route.

### 8a. Customising the widget (style tokens in the iframe URL)

The site embedding the widget styles it through query parameters on the iframe `src`. Nothing is stored on the server, and every merchant can use them immediately.

```html
<iframe src="https://bridgepay.com.ng/pay/<token>/embed?accent=2f6b3a&bg=fffaf0&radius=8&font=lora&button=donate"
        title="Payment progress" width="100%" height="360"
        style="border:0;max-width:480px" loading="lazy"></iframe>
<!-- optional: resizes the iframe to fit the card (useful with a custom font) -->
<script src="https://bridgepay.com.ng/embed.js" async></script>
```

| Token | Accepts | Effect |
|---|---|---|
| `theme` | `light` (default), `dark`, `auto` | Preset palette. `auto` follows the visitor's system, but only when no colour tokens other than `accent` are given |
| `accent` | hex (`2f6b3a`, `#2f6b3a`, `2f6`) | Button and progress bar. Also tints the track and avatar |
| `accent_text` | hex | Button text. Picked automatically (black or white) when missing or unreadable |
| `bg` | hex, or `transparent` | Card background. Border, track and avatar are derived from it |
| `text`, `muted` | hex | Main and secondary text. Ignored if contrast with `bg` is below 3:1 |
| `border` | hex, or `none` | Card border |
| `track` | hex | Empty part of the progress bar |
| `radius` | 0–32 | Card corner radius in px (default 24). The button stays a pill when this is ≥16, otherwise it matches |
| `button_radius` | 0–32, or `full` | Button corners |
| `font` | `inter, poppins, montserrat, lato, open-sans, roboto, nunito, raleway, lora, merriweather, playfair-display, dm-sans, work-sans, source-sans-3, manrope, outfit, plus-jakarta-sans, mulish, figtree`, or `system` | Loaded from Google Fonts |
| `button` | `pay, pay-now (default), donate, donate-now, give, give-now, support, contribute` | Button label |

Rules (see `bridgepay-client/lib/embed-theme.ts`):
- Anything invalid is ignored and the default is used. Colours must be hex, numbers are bounded, and fonts and labels come from allowlists. A value reaches CSS only after it passes these checks, so the URL cannot inject CSS or put arbitrary text on the card.
- "Secured by BridgePay" always shows, and the logo turns light on dark backgrounds. The button always opens BridgePay's own pay page in a new tab.
- Auto-height: the card (`components/pay-link/EmbedHeight.tsx`) posts `{type:"bridgepay:embed:height", height}` to the parent page. `public/embed.js` accepts the message only from its own origin and only resizes the iframe that sent it. Without the script, the iframe keeps its fixed height.

---

## 9. Merchant app UI

On each bucket, a "Manage" sheet offers:
- **Share link**: calls `POST …/share-link` and opens the native share sheet with `"Pay {org} ({bucket})\n{url}"` (just `"Pay {org}"` for the default bucket). Dismissing the share sheet is not an error.
- **Website embed** (owner/admin): a form with an enable toggle, a target in whole naira (optional, ≤ ₦100bn), and "runs for N days" (optional, ≤ 3650). N days converts to `ends_at` = 23:59:59 local time on day N (`endsAtFromDays`). The form saves through `PUT …/progress`. Once enabled and saved, it shows a **Copy embed code** button for the iframe snippet. The form pre-fills from `share-link`'s `progress`.

---

## 10. Security and correctness checklist

- [ ] Use a 128-bit random token in the URL. Validate the format before any DB query.
- [ ] Every public route goes through one `resolve()` that returns the same 404 for every "not usable" case.
- [ ] Public responses never include balances. Progress shows only aggregate totals, only when opted in, and returns 404 otherwise.
- [ ] Rate-limit each public route separately (30 / 60 / 6 / 40 per minute).
- [ ] Use `no-store` fetches on the public pages.
- [ ] Link creation is idempotent (conditional update plus retry on duplicate key).
- [ ] Narration codes use an unambiguous alphabet, are parsed loosely, and are confirmed against the DB per merchant. Unmatched credits go to the default bucket.
- [ ] Option B: record before calling the provider. Treat webhooks only as prompts, and read amounts from the provider API. Verify our reference and VA id. Claim with a conditional status update. Use a unique `session_id`. Close the VA after one payment. Never resend a forward whose outcome is unknown. Hand over to a human after limits are reached.
- [ ] Only owner/admin roles can turn on the public money display.
- [ ] The embed route is frameable; everything else is not.
- [ ] Money is in integer minor units. The fee rounds up. The progress percent rounds down.

---

## 11. Environment

| Var | Purpose |
|---|---|
| `PAY_LINK_BASE_URL` | Base for `url` / `embed_url` (e.g. `https://bridgepay.com.ng/pay`) |
| `PAY_LINK_VIRTUAL_ACCOUNTS_ENABLED` | `"true"` turns on option B |
| `SAFEHAVEN_COLLECTION_ACCOUNT` | Platform account that virtual accounts settle into |
| `PAY_LINK_CALLBACK_URL` | Provider webhook URL for virtual-account transfers |
| `NEXT_PUBLIC_BASEURL` | API base used by the public pages |

## 12. Suggested build order for a new project

1. Schema fields, indexes, and the token/code helpers, with unit tests (parser, percent, fee).
2. `share-link` endpoint, public `GET /pay-links/:token`, and `resolve()`.
3. Narration-code routing in the incoming-credit handler.
4. Public pay page (option A only).
5. `PUT /progress`, `GET /progress`, the embed page, and the merchant app embed form and snippet.
6. Option B behind a flag: payments collection, create/status endpoints, `check`, the cron job, forwarding with retries, then admin review tools.
