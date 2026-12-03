import { cacheLife, cacheTag } from "next/cache";
import { collections } from "@/content";
import type { Campaign } from "@/content/schema";

export async function getCampaigns({
  status,
}: { status?: Campaign["status"] | Campaign["status"][] } = {}) {
  "use cache";
  cacheLife("max");
  cacheTag("campaign");
  const wanted = status ? (Array.isArray(status) ? status : [status]) : null;
  return collections.campaigns.filter(
    (c) => !wanted || wanted.includes(c.status),
  );
}

export async function getCampaign(slug: string) {
  "use cache";
  cacheLife("max");
  cacheTag("campaign", `campaign:${slug}`);
  return collections.campaigns.find((c) => c.slug === slug) ?? null;
}

export type CampaignStats = {
  raised: number;
  goal: number;
  donors: number;
  recentDonors: { name: string; amount: number; at: string }[];
};

/**
 * Raised / donors / donor wall for a campaign.
 * P0–P6: offline adjustment only (no ledger yet). P7 replaces the body with a
 * ledger query; the webhook revalidates `campaign:<slug>`.
 */
export async function getCampaignStats(
  slug: string,
): Promise<CampaignStats | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("campaign", `campaign:${slug}`);
  const campaign = collections.campaigns.find((c) => c.slug === slug);
  if (!campaign) return null;
  return {
    raised: campaign.offlineRaisedAdjustment,
    goal: campaign.goalAmount,
    donors: 0,
    recentDonors: [],
  };
}
