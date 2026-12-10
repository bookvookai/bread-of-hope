import "server-only";
import type { DonateCampaign } from "@/components/donate/donate-form";
import type { Campaign } from "@/content/schema";
import { donationsConfig } from "./config";

/** The public bits of a campaign the donate form needs. */
export const toDonateCampaign = (c: Campaign): DonateCampaign => ({
  slug: c.slug,
  title: c.title,
  amounts: c.suggestedAmounts,
  minAmount: c.minAmount,
  maxAmount: Math.min(c.maxAmount, donationsConfig.maxAmount),
  presetAmount: c.presetAmount,
  allowRecurring: c.allowRecurring,
});

/** Same fee numbers the server uses, for the live total. */
export const donateFee = () => ({
  percent: donationsConfig.feePercent,
  fixedCents: donationsConfig.feeFixedCents,
});

export const turnstileSiteKey = () =>
  process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || undefined;
