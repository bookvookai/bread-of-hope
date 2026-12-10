import { revalidateTag } from "next/cache";
import { fetchCampaignsFresh } from "@/sanity/data/fresh";
import { isAdminRequest, stripeConfigured } from "@/lib/donations/config";
import { getLedger } from "@/lib/donations/ledger";
import { syncCampaignPaymentLinks } from "@/lib/donations/payment-links";
import { getStripe } from "@/lib/donations/stripe";

/**
 * Run the payment-link sync (P7.13) for every campaign on demand. Staff/CI
 * only (Bearer DONATIONS_ADMIN_TOKEN). Publishing in the Studio already
 * syncs that campaign (/api/sanity/webhook); this catches up on everything,
 * e.g. campaigns whose end date has passed.
 */
export async function POST(request: Request) {
  if (!isAdminRequest(request))
    return new Response("Unauthorized", { status: 401 });
  const ledger = getLedger();
  if (!ledger || !stripeConfigured())
    return new Response("Donations are not configured", { status: 503 });

  const results = await syncCampaignPaymentLinks(
    await fetchCampaignsFresh(),
    getStripe(),
    ledger,
  );
  for (const r of results)
    if (r.action !== "unchanged" && r.action !== "skipped")
      revalidateTag(`campaign:${r.campaign}`, { expire: 0 });
  return Response.json({ results });
}
