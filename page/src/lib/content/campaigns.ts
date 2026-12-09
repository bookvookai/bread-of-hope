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
  /** Whole days until `endDate` (rounded up); null when there's no end date. */
  daysLeft: number | null;
  /** Closed by status, or past its end date. */
  ended: boolean;
  recentDonors: { name: string; amount: number; at: string }[];
  /** When these figures were computed (for "2 hours ago"). */
  asOf: string;
};

/**
 * Sample figures so the GoFundMe-style UI can be reviewed before the Phase 7
 * ledger exists. Only used when CAMPAIGN_FIXTURES=1 (never in production).
 */
const FIXTURE_DONORS = [
  { name: "Ada O.", amount: 50, hoursAgo: 2 },
  { name: "Anonymous", amount: 25, hoursAgo: 7 },
  { name: "Michael T.", amount: 100, hoursAgo: 26 },
  { name: "Grace A.", amount: 10, hoursAgo: 51 },
  { name: "Anonymous", amount: 250, hoursAgo: 96 },
];

/**
 * Raised / donors / days left / donor wall for a campaign.
 * P0–P6: offline adjustment only (no ledger yet). P7 replaces the body with a
 * ledger query; the webhook revalidates `campaign:<slug>`. Cached for hours
 * so "days left" stays current.
 */
export async function getCampaignStats(
  slug: string,
): Promise<CampaignStats | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("campaign", `campaign:${slug}`);
  const campaign = collections.campaigns.find((c) => c.slug === slug);
  if (!campaign) return null;

  const now = new Date();
  const end = campaign.endDate
    ? new Date(`${campaign.endDate}T23:59:59`)
    : null;
  const daysLeft = end
    ? Math.max(0, Math.ceil((end.getTime() - now.getTime()) / 86_400_000))
    : null;
  const ended = campaign.status !== "active" || daysLeft === 0;

  const fixtures =
    process.env.CAMPAIGN_FIXTURES === "1" &&
    process.env.NODE_ENV !== "production";
  if (fixtures) {
    const raised = Math.round(campaign.goalAmount * 0.42);
    return {
      raised,
      goal: campaign.goalAmount,
      donors: 37,
      daysLeft: daysLeft ?? 23,
      ended,
      asOf: now.toISOString(),
      recentDonors: FIXTURE_DONORS.map((d) => ({
        name: d.name,
        amount: d.amount,
        at: new Date(now.getTime() - d.hoursAgo * 3_600_000).toISOString(),
      })),
    };
  }

  return {
    raised: campaign.offlineRaisedAdjustment,
    goal: campaign.goalAmount,
    donors: 0,
    daysLeft,
    ended,
    asOf: now.toISOString(),
    recentDonors: [],
  };
}
