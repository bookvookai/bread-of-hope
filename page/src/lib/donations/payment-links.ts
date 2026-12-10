import "server-only";
import { createHash } from "node:crypto";
import type Stripe from "stripe";
import type { Campaign } from "@/content/schema";
import { siteUrl } from "@/lib/site";
import { donationsConfig } from "./config";
import type { Ledger } from "./ledger";
import type { CampaignPaymentLink } from "./types";

export type SyncAction =
  | "created"
  | "replaced"
  | "reactivated"
  | "deactivated"
  | "renamed"
  | "unchanged"
  | "skipped";

export type SyncResult = { campaign: string; action: SyncAction; url?: string };

/**
 * Stripe caps "donor chooses the amount" Payment Links at $10,000. Bigger
 * gifts go through the website form (up to DONATIONS_MAX_AMOUNT) or a cheque.
 */
const STRIPE_LINK_MAX = 10_000;
const linkMax = (c: Campaign) =>
  Math.min(c.maxAmount, donationsConfig.maxAmount, STRIPE_LINK_MAX);

const today = () => new Date().toISOString().slice(0, 10);

/** Live = active and not past its end date. */
export const isLive = (c: Campaign) =>
  c.status === "active" && (!c.endDate || c.endDate >= today());

/** Settings a link is built from; a change means a new link. */
function settingsOf(c: Campaign) {
  const amounts = {
    min: c.minAmount,
    preset: c.presetAmount ?? null,
    max: linkMax(c),
  };
  return createHash("sha256")
    .update(JSON.stringify(amounts))
    .digest("hex")
    .slice(0, 16);
}

const linkMetadata = (slug: string) => ({
  campaign_slug: slug,
  source: "payment_link",
});

async function createLink(
  stripe: Stripe,
  c: Campaign,
  productId: string,
  /** Bumped per replacement so reverting settings still makes a new link. */
  generation = 0,
) {
  const settings = settingsOf(c);
  const key = `boh-link-${c.slug}-${settings}-${generation}`;
  const price = await stripe.prices.create(
    {
      currency: "usd",
      product: productId,
      custom_unit_amount: {
        enabled: true,
        minimum: Math.round(c.minAmount * 100),
        maximum: Math.round(linkMax(c) * 100),
        ...(c.presetAmount ? { preset: Math.round(c.presetAmount * 100) } : {}),
      },
      metadata: linkMetadata(c.slug),
    },
    { idempotencyKey: `${key}-price` },
  );
  const link = await stripe.paymentLinks.create(
    {
      line_items: [{ price: price.id, quantity: 1 }],
      submit_type: "donate",
      customer_creation: "always",
      name_collection: { individual: { enabled: true, optional: true } },
      custom_fields: [
        {
          key: "display_name",
          label: {
            type: "custom",
            custom: "Name for donor list (blank = anonymous)",
          },
          type: "text",
          optional: true,
        },
      ],
      metadata: linkMetadata(c.slug),
      payment_intent_data: {
        metadata: linkMetadata(c.slug),
        description: `Gift to Bread of Hope: ${c.title}`,
      },
      after_completion: {
        type: "redirect",
        redirect: {
          url: `${siteUrl}/donate/thank-you?session_id={CHECKOUT_SESSION_ID}`,
        },
      },
      inactive_message:
        "This campaign has ended. Thank you! You can still help at breadhopelife.org/give.",
    },
    { idempotencyKey: `${key}-link` },
  );
  return { price, link, settings };
}

/**
 * Make Stripe match the campaign list (P7.13). Idempotent: running it twice
 * changes nothing.
 *
 * - Live campaign with no link → Product + "donor chooses amount" Price +
 *   Payment Link (campaign tagged in metadata, redirect to our thank-you page).
 * - Ended / closed / archived → link switched off (Stripe then shows the
 *   inactive message).
 * - Amount settings changed → new link, old one switched off (kept in history).
 * - Title changed → Product renamed.
 */
export async function syncCampaignPaymentLinks(
  campaigns: Campaign[],
  stripe: Stripe,
  ledger: Ledger,
): Promise<SyncResult[]> {
  const results: SyncResult[] = [];
  const now = () => new Date().toISOString();

  for (const c of campaigns) {
    if (c.status === "draft") {
      results.push({ campaign: c.slug, action: "skipped" });
      continue;
    }
    const existing = await ledger.getPaymentLink(c.slug);
    const live = isLive(c);
    const productName = `Donation: ${c.title}`;

    if (!live) {
      if (existing?.active) {
        await stripe.paymentLinks.update(existing.paymentLinkId, {
          active: false,
        });
        await ledger.savePaymentLink({
          ...existing,
          active: false,
          syncedAt: now(),
        });
        results.push({ campaign: c.slug, action: "deactivated" });
      } else results.push({ campaign: c.slug, action: "unchanged" });
      continue;
    }

    if (!existing) {
      const product = await stripe.products.create(
        { name: productName, metadata: linkMetadata(c.slug) },
        { idempotencyKey: `boh-product-${c.slug}` },
      );
      const { price, link, settings } = await createLink(stripe, c, product.id);
      const record: CampaignPaymentLink = {
        id: `paymentLink.${c.slug}`,
        campaign: c.slug,
        paymentLinkId: link.id,
        url: link.url,
        productId: product.id,
        priceId: price.id,
        active: true,
        settings,
        history: [],
        syncedAt: now(),
      };
      await ledger.savePaymentLink(record);
      results.push({ campaign: c.slug, action: "created", url: link.url });
      continue;
    }

    const product = await stripe.products.retrieve(existing.productId);
    let renamed = false;
    if (product.name !== productName) {
      await stripe.products.update(existing.productId, { name: productName });
      renamed = true;
    }

    if (existing.settings !== settingsOf(c)) {
      const { price, link, settings } = await createLink(
        stripe,
        c,
        existing.productId,
        existing.history.length + 1,
      );
      if (existing.active)
        await stripe.paymentLinks.update(existing.paymentLinkId, {
          active: false,
        });
      await ledger.savePaymentLink({
        ...existing,
        paymentLinkId: link.id,
        url: link.url,
        priceId: price.id,
        active: true,
        settings,
        history: [
          {
            paymentLinkId: existing.paymentLinkId,
            url: existing.url,
            deactivatedAt: now(),
          },
          ...existing.history,
        ],
        syncedAt: now(),
      });
      results.push({ campaign: c.slug, action: "replaced", url: link.url });
      continue;
    }

    if (!existing.active) {
      await stripe.paymentLinks.update(existing.paymentLinkId, {
        active: true,
      });
      await ledger.savePaymentLink({
        ...existing,
        active: true,
        syncedAt: now(),
      });
      results.push({
        campaign: c.slug,
        action: "reactivated",
        url: existing.url,
      });
      continue;
    }

    results.push({
      campaign: c.slug,
      action: renamed ? "renamed" : "unchanged",
      url: existing.url,
    });
  }
  return results;
}

/**
 * Switch off a campaign's link when the campaign itself is gone (deleted or
 * unpublished in the Studio), so a printed QR code stops taking money.
 */
export async function deactivateCampaignLink(
  slug: string,
  stripe: Stripe,
  ledger: Ledger,
): Promise<SyncResult> {
  const existing = await ledger.getPaymentLink(slug);
  if (!existing?.active) return { campaign: slug, action: "unchanged" };
  await stripe.paymentLinks.update(existing.paymentLinkId, { active: false });
  await ledger.savePaymentLink({
    ...existing,
    active: false,
    syncedAt: new Date().toISOString(),
  });
  return { campaign: slug, action: "deactivated" };
}
