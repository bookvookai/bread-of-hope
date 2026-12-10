import "server-only";
import Stripe from "stripe";
import { donationsConfig } from "./config";

let client: Stripe | null = null;

/** Server-only Stripe client. Throws if the secret key isn't configured. */
export function getStripe(): Stripe {
  if (!donationsConfig.stripeSecretKey)
    throw new Error("STRIPE_SECRET_KEY is not set");
  client ??= new Stripe(donationsConfig.stripeSecretKey, {
    appInfo: { name: "breadhopelife.org", url: "https://breadhopelife.org" },
    maxNetworkRetries: 2,
  });
  return client;
}

/**
 * Total to charge so Bread of Hope receives `cents` after Stripe's fee:
 * (amount + fixed) / (1 − percent). Rounded up to the cent.
 */
export function grossUpForFee(
  cents: number,
  percent = donationsConfig.feePercent,
  fixedCents = donationsConfig.feeFixedCents,
) {
  return Math.ceil((cents + fixedCents) / (1 - percent / 100));
}
