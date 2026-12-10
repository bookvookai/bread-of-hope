import "server-only";

/**
 * Donations configuration (Phase 7). All secrets are server-only env vars;
 * see .env.example. Nothing here is sent to the browser.
 */
export const donationsConfig = {
  stripeSecretKey: process.env.STRIPE_SECRET_KEY,
  stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET,
  /** Stripe's no-code customer portal login link (Settings → Billing → Customer portal). */
  portalLoginUrl: process.env.STRIPE_PORTAL_LOGIN_URL,
  /**
   * Fee the donor can choose to cover. Stripe's standard US card rate is
   * 2.9% + 30¢; nonprofits approved for Stripe's discount pay 2.2% + 30¢.
   */
  feePercent: Number(process.env.STRIPE_FEE_PERCENT ?? 2.9),
  feeFixedCents: Number(process.env.STRIPE_FEE_FIXED_CENTS ?? 30),
  /** Hard ceiling for a single online gift, in dollars (typos, fraud). */
  maxAmount: Number(process.env.DONATION_MAX_AMOUNT ?? 25_000),
  /** Bearer token for the staff tools (CSV export, payment-link sync). */
  adminToken: process.env.DONATIONS_ADMIN_TOKEN,
  turnstileSecret: process.env.TURNSTILE_SECRET_KEY,
};

export const stripeConfigured = () => !!donationsConfig.stripeSecretKey;

/** Constant-time check of `Authorization: Bearer <token>` (or ?token=). */
export function isAdminRequest(request: Request) {
  const expected = donationsConfig.adminToken;
  if (!expected || expected.length < 24) return false;
  const header = request.headers.get("authorization") ?? "";
  const given =
    header.replace(/^Bearer\s+/i, "") ||
    new URL(request.url).searchParams.get("token") ||
    "";
  if (given.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < given.length; i++)
    diff |= given.charCodeAt(i) ^ expected.charCodeAt(i);
  return diff === 0;
}
