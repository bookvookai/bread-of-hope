import { revalidateTag } from "next/cache";
import Stripe from "stripe";
import { donationsConfig } from "@/lib/donations/config";
import { getLedger } from "@/lib/donations/ledger";
import { getStripe } from "@/lib/donations/stripe";
import { handleStripeEvent } from "@/lib/donations/webhook";

/**
 * Stripe → ledger (P7.4). Verifies the signature against the raw body, records
 * the event, then refreshes the campaign's figures. Responds 500 on failure so
 * Stripe retries (handlers are idempotent).
 */
export async function POST(request: Request) {
  const secret = donationsConfig.stripeWebhookSecret;
  const ledger = getLedger();
  if (!secret || !ledger)
    return new Response("Donations are not configured", { status: 503 });

  const signature = request.headers.get("stripe-signature");
  if (!signature) return new Response("Missing signature", { status: 400 });

  const body = await request.text();
  let event: Stripe.Event;
  try {
    event = await Stripe.webhooks.constructEventAsync(body, signature, secret);
  } catch {
    return new Response("Invalid signature", { status: 400 });
  }

  try {
    const result = await handleStripeEvent(event, {
      ledger,
      stripe: donationsConfig.stripeSecretKey ? getStripe() : undefined,
    });
    if (result.campaign) {
      // Totals must be right on the next view, not served stale.
      revalidateTag(`campaign:${result.campaign}`, { expire: 0 });
    }
    return Response.json({ received: true, ...result });
  } catch (e) {
    console.error(`[donations] ${event.type} ${event.id} failed`, e);
    return new Response("Handler failed", { status: 500 });
  }
}
