import { sanityConfigured } from "../env";
import { client } from "../lib/client";
import { CAMPAIGNS_QUERY } from "../queries";
import { toCampaigns } from "./map";

/**
 * Published campaigns straight from Sanity, bypassing every cache. For the
 * payment-link sync (scripts, staff endpoint, publish webhook), which must
 * act on what is published right now.
 */
export async function fetchCampaignsFresh() {
  if (!sanityConfigured) throw new Error("Sanity isn't set up.");
  return toCampaigns(await client.fetch(CAMPAIGNS_QUERY));
}
