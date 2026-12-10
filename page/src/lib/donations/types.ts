/**
 * One gift, as recorded from Stripe (or imported / entered offline).
 * Amounts are integer cents (USD). Stripe is the source of truth for money;
 * the ledger is a fast, queryable copy written only by the webhook, the
 * payment-link sync and the import scripts.
 */
export type DonationStatus = "pending" | "succeeded" | "failed";

export type DonationSource =
  "site_form" | "payment_link" | "offline" | "givewp_import";

export type Donation = {
  /** Stable id: `donation.<payment_intent id>` (or `donation.givewp-<id>`). */
  id: string;
  paymentIntentId?: string;
  checkoutSessionId?: string;
  subscriptionId?: string;
  invoiceId?: string;
  paymentLinkId?: string;
  campaign: string;
  source: DonationSource;
  status: DonationStatus;
  /** Gross amount the donor paid, cents. */
  amount: number;
  /** Of which, the processing fee the donor chose to cover, cents. */
  coveredFee: number;
  refunded: number;
  disputed: boolean;
  currency: "usd";
  recurring: boolean;
  donorName?: string;
  donorEmail?: string;
  /** Name for the public donor list; empty = "Anonymous". */
  displayName?: string;
  anonymous: boolean;
  company?: string;
  comment?: string;
  createdAt: string;
  updatedAt: string;
};

export type CampaignPaymentLink = {
  /** `paymentLink.<campaign slug>` */
  id: string;
  campaign: string;
  paymentLinkId: string;
  url: string;
  productId: string;
  priceId: string;
  active: boolean;
  /** Hash of the settings the link was built from (title, amounts). */
  settings: string;
  /** Older links for this campaign, newest first. */
  history: { paymentLinkId: string; url: string; deactivatedAt: string }[];
  syncedAt: string;
};

export type CampaignTotals = {
  /** Net raised in cents: succeeded gifts − refunds. */
  raised: number;
  donors: number;
  recent: Pick<
    Donation,
    "displayName" | "anonymous" | "amount" | "createdAt"
  >[];
};

/** Rank used so a late "pending" event never overwrites "succeeded". */
export const STATUS_RANK: Record<DonationStatus, number> = {
  pending: 0,
  failed: 1,
  succeeded: 2,
};
