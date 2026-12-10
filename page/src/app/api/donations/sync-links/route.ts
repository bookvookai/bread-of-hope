import { revalidateTag } from "next/cache";
import { collections } from "@/content";
import { isAdminRequest, stripeConfigured } from "@/lib/donations/config";
import { getLedger } from "@/lib/donations/ledger";
import { syncCampaignPaymentLinks } from "@/lib/donations/payment-links";
import { getStripe } from "@/lib/donations/stripe";

/**
 * Run the payment-link sync (P7.13) on demand, e.g. after a campaign is
 * published or ends. Staff/CI only (Bearer DONATIONS_ADMIN_TOKEN). From
 * Phase 8 the Sanity publish webhook calls this.
 */
export async function POST(request: Request) {
  if (!isAdminRequest(request))
    return new Response("Unauthorized", { status: 401 });
  const ledger = getLedger();
  if (!ledger || !stripeConfigured())
    return new Response("Donations are not configured", { status: 503 });

  const results = await syncCampaignPaymentLinks(
    collections.campaigns,
    getStripe(),
    ledger,
  );
  for (const r of results)
    if (r.action !== "unchanged" && r.action !== "skipped")
      revalidateTag(`campaign:${r.campaign}`, { expire: 0 });
  return Response.json({ results });
}
