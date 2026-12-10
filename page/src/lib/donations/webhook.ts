import "server-only";
import type Stripe from "stripe";
import type { Ledger } from "./ledger";
import type { Donation } from "./types";

const FALLBACK_CAMPAIGN = "support-all-our-programs";

type Ctx = {
  ledger: Ledger;
  /** Only needed for subscription renewals (invoice → payment intent). */
  stripe?: Stripe;
};

/** What to revalidate after handling an event. */
export type HandledEvent = { campaign?: string; note: string };

const id = (v: string | { id: string } | null | undefined) =>
  typeof v === "string" ? v : (v?.id ?? undefined);

function displayNameFrom(session: Stripe.Checkout.Session) {
  const field = session.custom_fields?.find((f) => f.key === "display_name");
  return field?.text?.value?.trim() || undefined;
}

async function campaignFor(
  ctx: Ctx,
  metadata: Stripe.Metadata | null | undefined,
  paymentLinkId?: string,
) {
  const slug = metadata?.campaign_slug;
  if (slug) return slug;
  if (paymentLinkId) {
    const viaLink = await ctx.ledger.campaignForPaymentLink(paymentLinkId);
    if (viaLink) return viaLink;
  }
  return FALLBACK_CAMPAIGN; // "Where most needed"
}

/**
 * Apply one verified Stripe event to the ledger (P7.4 / P7.15). Idempotent:
 * records are keyed by Stripe ids and merges never lower a status, so
 * duplicate or out-of-order deliveries change nothing.
 *
 * - One-time gifts (site form and payment links): checkout.session.completed
 *   (+ async_payment_succeeded / failed for bank debits).
 * - Monthly gifts: every paid invoice, first and renewals (invoice.paid).
 * - Refunds, disputes and subscription status changes update the record.
 */
export async function handleStripeEvent(
  event: Stripe.Event,
  ctx: Ctx,
): Promise<HandledEvent> {
  const { ledger } = ctx;
  switch (event.type) {
    case "checkout.session.completed":
    case "checkout.session.async_payment_succeeded":
    case "checkout.session.async_payment_failed": {
      const s = event.data.object;
      const paymentLinkId = id(s.payment_link);
      const campaign = await campaignFor(ctx, s.metadata, paymentLinkId);

      if (s.mode === "subscription") {
        const subscriptionId = id(s.subscription);
        if (subscriptionId)
          await ledger.saveSubscription({
            id: `subscription.${subscriptionId}`,
            subscriptionId,
            campaign,
            status: "active",
            amount: s.amount_total ?? 0,
            donorEmail: s.customer_details?.email ?? undefined,
            updatedAt: new Date().toISOString(),
          });
        // The money itself is recorded from invoice.paid.
        return { campaign, note: "subscription started" };
      }
      if (s.mode !== "payment") return { note: `ignored ${s.mode} session` };

      const paymentIntentId = id(s.payment_intent);
      if (!paymentIntentId) return { note: "no payment intent" };
      const status: Donation["status"] =
        event.type === "checkout.session.async_payment_failed"
          ? "failed"
          : event.type === "checkout.session.async_payment_succeeded" ||
              s.payment_status === "paid"
            ? "succeeded"
            : "pending";

      await ledger.upsertDonation({
        id: `donation.${paymentIntentId}`,
        paymentIntentId,
        checkoutSessionId: s.id,
        paymentLinkId,
        campaign,
        source: paymentLinkId ? "payment_link" : "site_form",
        status,
        amount: s.amount_total ?? 0,
        coveredFee: Number(s.metadata?.covered_fee ?? 0) || 0,
        recurring: false,
        donorName: s.customer_details?.name ?? undefined,
        donorEmail: s.customer_details?.email ?? undefined,
        displayName: displayNameFrom(s),
        anonymous: s.metadata?.anonymous === "true",
        company: s.metadata?.company || undefined,
        comment: s.metadata?.comment || undefined,
        createdAt: new Date(s.created * 1000).toISOString(),
      });
      return { campaign, note: `gift ${status}` };
    }

    case "invoice.paid": {
      const inv = event.data.object;
      const details = inv.parent?.subscription_details;
      const subscriptionId = id(details?.subscription);
      if (!subscriptionId || !inv.id)
        return { note: "not a subscription invoice" };
      const sub = await ledger.getSubscription(subscriptionId);
      const campaign =
        details?.metadata?.campaign_slug ?? sub?.campaign ?? FALLBACK_CAMPAIGN;

      // Find the payment intent so refunds can be matched later.
      let paymentIntentId: string | undefined;
      if (ctx.stripe) {
        const payments = await ctx.stripe.invoicePayments.list({
          invoice: inv.id,
          limit: 5,
        });
        paymentIntentId = payments.data
          .map((p) => id(p.payment.payment_intent))
          .find(Boolean);
      }
      const key = paymentIntentId ?? inv.id;
      await ledger.upsertDonation({
        id: `donation.${key}`,
        paymentIntentId,
        invoiceId: inv.id,
        subscriptionId,
        campaign,
        source: "site_form",
        status: "succeeded",
        amount: inv.amount_paid,
        coveredFee: Number(details?.metadata?.covered_fee ?? 0) || 0,
        recurring: true,
        donorName: inv.customer_name ?? undefined,
        donorEmail: inv.customer_email ?? undefined,
        anonymous: details?.metadata?.anonymous === "true",
        company: details?.metadata?.company || undefined,
        comment: details?.metadata?.comment || undefined,
        createdAt: new Date(inv.created * 1000).toISOString(),
      });
      return { campaign, note: "monthly gift recorded" };
    }

    case "charge.refunded": {
      const charge = event.data.object;
      const pi = id(charge.payment_intent);
      const donation = pi ? await ledger.findByPaymentIntent(pi) : null;
      if (!donation) return { note: "refund for unknown payment" };
      await ledger.upsertDonation({
        id: donation.id,
        refunded: charge.amount_refunded,
      });
      return { campaign: donation.campaign, note: "refund recorded" };
    }

    case "charge.dispute.created": {
      const dispute = event.data.object;
      const pi = id(dispute.payment_intent);
      const donation = pi ? await ledger.findByPaymentIntent(pi) : null;
      if (!donation) return { note: "dispute for unknown payment" };
      await ledger.upsertDonation({ id: donation.id, disputed: true });
      console.warn(
        `[donations] DISPUTE on ${donation.id} (${donation.campaign}): check the Stripe dashboard`,
      );
      return { campaign: donation.campaign, note: "dispute flagged" };
    }

    case "customer.subscription.updated":
    case "customer.subscription.deleted": {
      const sub = event.data.object;
      const existing = await ledger.getSubscription(sub.id);
      await ledger.saveSubscription({
        id: `subscription.${sub.id}`,
        subscriptionId: sub.id,
        campaign:
          sub.metadata?.campaign_slug ??
          existing?.campaign ??
          FALLBACK_CAMPAIGN,
        status: sub.status,
        amount: existing?.amount ?? 0,
        donorEmail: existing?.donorEmail,
        updatedAt: new Date().toISOString(),
      });
      return { note: `subscription ${sub.status}` };
    }

    default:
      return { note: `ignored ${event.type}` };
  }
}
