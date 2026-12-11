"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getCampaign, getCampaignSchedule } from "@/lib/content/campaigns";
import { donationsConfig, stripeConfigured } from "@/lib/donations/config";
import { rateLimited, verifyTurnstile } from "@/lib/donations/guard";
import { getStripe, grossUpForFee } from "@/lib/donations/stripe";
import { TURNSTILE_TOKEN_MAX } from "@/lib/donations/turnstile";
import { siteUrl } from "@/lib/site";

export type DonateState = {
  error?: string;
  fieldErrors?: Partial<Record<"amount" | "campaign" | "terms", string>>;
};

const checkbox = z
  .union([z.literal("on"), z.literal("true"), z.literal("")])
  .optional()
  .transform((v) => v === "on" || v === "true");

const input = z.object({
  campaign: z.string().regex(/^[a-z0-9-]+$/),
  amount: z
    .string()
    .transform((s) => Number(s.replace(/[^0-9.]/g, "")))
    .pipe(z.number().finite().positive()),
  frequency: z.enum(["once", "monthly"]).default("once"),
  coverFee: checkbox,
  anonymous: checkbox,
  company: z.string().trim().max(100).optional(),
  comment: z.string().trim().max(500).optional(),
  terms: checkbox,
  "cf-turnstile-response": z.string().max(TURNSTILE_TOKEN_MAX).optional(),
});

/** Stripe metadata values are capped at 500 characters. */
const meta = (v: string | undefined) => (v ? v.slice(0, 490) : "");

/**
 * Create a Stripe Checkout Session for a gift and send the donor to it.
 *
 * Everything that matters is decided here, never trusted from the browser:
 * the campaign must exist and be live, the amount must be within the
 * campaign's minimum and the site maximum, monthly only where allowed, and
 * the fee top-up is recomputed server-side. Nothing is recorded as paid
 * here; only the Stripe webhook does that.
 */
export async function createDonationCheckout(
  _prev: DonateState,
  formData: FormData,
): Promise<DonateState> {
  const parsed = input.safeParse(Object.fromEntries(formData));
  if (!parsed.success)
    return {
      fieldErrors: { amount: "Please enter an amount in US dollars." },
    };
  const data = parsed.data;

  const campaign = await getCampaign(data.campaign);
  const stats = campaign ? await getCampaignSchedule(campaign.slug) : null;
  if (!campaign || !stats || stats.ended)
    return {
      fieldErrors: {
        campaign:
          "This campaign is no longer taking gifts. Please choose another.",
      },
    };
  if (data.amount < campaign.minAmount)
    return {
      fieldErrors: {
        amount: `The minimum gift is $${campaign.minAmount}.`,
      },
    };
  const maxAmount = Math.min(campaign.maxAmount, donationsConfig.maxAmount);
  if (data.amount > maxAmount)
    return {
      fieldErrors: {
        amount: `For gifts over $${maxAmount.toLocaleString("en-US")}, please contact us and we'll help.`,
      },
    };
  if (!data.terms)
    return {
      fieldErrors: { terms: "Please agree to the donation policy." },
    };
  const monthly = data.frequency === "monthly" && campaign.allowRecurring;

  const h = await headers();
  const ip =
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    h.get("x-real-ip") ??
    "unknown";
  if (rateLimited(ip))
    return {
      error:
        "Too many attempts from your connection. Please wait a few minutes and try again.",
    };
  if (!(await verifyTurnstile(data["cf-turnstile-response"] ?? null, ip)))
    return { error: "We couldn't verify you're human. Please try again." };

  if (!stripeConfigured())
    return {
      error:
        "Online card giving is being set up. Please try again soon, or give in naira or by cheque.",
    };

  const base = Math.round(data.amount * 100);
  const total = data.coverFee ? grossUpForFee(base) : base;
  const metadata = {
    campaign_slug: campaign.slug,
    source: "site_form",
    frequency: monthly ? "monthly" : "once",
    base_amount: String(base),
    covered_fee: String(total - base),
    anonymous: data.anonymous ? "true" : "false",
    company: meta(data.company),
    comment: meta(data.comment),
  };
  const productName = `Donation: ${campaign.title}`;
  const description = monthly
    ? `Monthly gift to Bread of Hope: ${campaign.title}`
    : `Gift to Bread of Hope: ${campaign.title}`;

  let url: string | null;
  try {
    const session = await getStripe().checkout.sessions.create({
      mode: monthly ? "subscription" : "payment",
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "usd",
            unit_amount: total,
            product_data: { name: productName },
            ...(monthly ? { recurring: { interval: "month" as const } } : {}),
          },
        },
      ],
      ...(monthly
        ? { subscription_data: { metadata, description } }
        : {
            submit_type: "donate" as const,
            customer_creation: "always" as const,
            payment_intent_data: { metadata, description },
          }),
      metadata,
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
      success_url: `${siteUrl}/donate/thank-you?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${siteUrl}/donate/cancelled?campaign=${campaign.slug}`,
    });
    url = session.url;
  } catch (e) {
    console.error("[donate] checkout session failed", e);
    return {
      error:
        "We couldn't start the secure checkout. Nothing was charged. Please try again in a moment.",
    };
  }
  if (!url)
    return {
      error: "We couldn't start the secure checkout. Please try again.",
    };
  redirect(url);
}
