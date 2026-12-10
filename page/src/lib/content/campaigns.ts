import { cacheLife, cacheTag } from "next/cache";
import type { Campaign } from "@/content/schema";
import { getLedger } from "@/lib/donations/ledger";
import { loadCampaigns } from "@/sanity/data/content";

/**
 * Every campaign, in display order, from Sanity. Publishing a campaign expires the
 * `campaign` tag (SanityLive, and the publish webhook).
 */
async function allCampaigns(): Promise<Campaign[]> {
  "use cache";
  cacheLife("max");
  cacheTag("campaign");
  return loadCampaigns(["campaign"]);
}

export async function getCampaigns({
  status,
}: { status?: Campaign["status"] | Campaign["status"][] } = {}) {
  "use cache";
  cacheLife("max");
  cacheTag("campaign");
  const wanted = status ? (Array.isArray(status) ? status : [status]) : null;
  return (await allCampaigns()).filter(
    (c) => !wanted || wanted.includes(c.status),
  );
}

export async function getCampaign(slug: string) {
  "use cache";
  cacheLife("max");
  cacheTag("campaign", `campaign:${slug}`);
  return (await allCampaigns()).find((c) => c.slug === slug) ?? null;
}

/** Goal and dates: static, part of the prebuilt page. */
export type CampaignSchedule = {
  goal: number;
  /** Whole days until `endDate` (rounded up); null when there's no end date. */
  daysLeft: number | null;
  /** Closed by status, or past its end date. */
  ended: boolean;
};

/** Money: fresh on every view (see getCampaignTotals). */
export type CampaignTotals = {
  raised: number;
  donors: number;
  recentDonors: { name: string; amount: number; at: string }[];
  /** When these figures were computed (for "2 hours ago"). */
  asOf: string;
};

export type CampaignStats = CampaignSchedule & CampaignTotals;

/**
 * Sample figures so the GoFundMe-style UI can be reviewed without real
 * gifts. Only used when CAMPAIGN_FIXTURES=1 (never in production).
 */
const FIXTURE_DONORS = [
  { name: "Ada O.", amount: 50, hoursAgo: 2 },
  { name: "Anonymous", amount: 25, hoursAgo: 7 },
  { name: "Michael T.", amount: 100, hoursAgo: 26 },
  { name: "Grace A.", amount: 10, hoursAgo: 51 },
  { name: "Anonymous", amount: 250, hoursAgo: 96 },
];
const fixtures = () =>
  process.env.CAMPAIGN_FIXTURES === "1" &&
  process.env.NODE_ENV !== "production";

/** Goal, days left and ended. Cached for hours so "days left" stays current. */
export async function getCampaignSchedule(
  slug: string,
): Promise<CampaignSchedule | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("campaign", `campaign:${slug}`);
  const campaign = await getCampaign(slug);
  if (!campaign) return null;
  const end = campaign.endDate
    ? new Date(`${campaign.endDate}T23:59:59`)
    : null;
  const daysLeft = end
    ? Math.max(0, Math.ceil((end.getTime() - Date.now()) / 86_400_000))
    : null;
  return {
    goal: campaign.goalAmount,
    daysLeft: fixtures() ? (daysLeft ?? 23) : daysLeft,
    ended: campaign.status !== "active" || daysLeft === 0,
  };
}

/**
 * Raised / donors / recent donors (P7.16): succeeded gifts − refunds from the
 * ledger, plus the campaign's offline adjustment (cheques, cash, opening
 * balance).
 *
 * Deliberately short-lived (expires in 2 minutes): Next leaves such entries
 * out of the prebuilt page and resolves them per request, so a donation
 * shows on the very next view. (With a long life the figures were baked into
 * the static page, and the first view after the webhook's revalidation
 * served the build-time numbers.) Callers render inside <Suspense> after
 * `await connection()`, so the build never tries to pre-fill them. The
 * webhook still revalidates `campaign:<slug>` so the next view is exact.
 */
export async function getCampaignTotals(
  slug: string,
): Promise<CampaignTotals | null> {
  "use cache";
  cacheLife({ stale: 30, revalidate: 60, expire: 120 });
  cacheTag("campaign", `campaign:${slug}`, `campaign-totals:${slug}`);
  const campaign = await getCampaign(slug);
  if (!campaign) return null;
  const now = new Date();

  if (fixtures())
    return {
      raised: Math.round(campaign.goalAmount * 0.42),
      donors: 37,
      asOf: now.toISOString(),
      recentDonors: FIXTURE_DONORS.map((d) => ({
        name: d.name,
        amount: d.amount,
        at: new Date(now.getTime() - d.hoursAgo * 3_600_000).toISOString(),
      })),
    };

  const ledger = getLedger();
  const totals = ledger
    ? await ledger.campaignTotals(slug, 6).catch((e: unknown) => {
        console.error(`[donations] totals for ${slug} failed`, e);
        return null;
      })
    : null;
  return {
    raised: campaign.offlineRaisedAdjustment + (totals?.raised ?? 0) / 100,
    donors: totals?.donors ?? 0,
    asOf: now.toISOString(),
    recentDonors: (totals?.recent ?? []).map((d) => ({
      name: d.anonymous || !d.displayName ? "Anonymous" : d.displayName,
      amount: d.amount / 100,
      at: d.createdAt,
    })),
  };
}

/** Schedule + totals. Request-time: use inside <Suspense> (or in actions). */
export async function getCampaignStats(
  slug: string,
): Promise<CampaignStats | null> {
  const [schedule, totals] = await Promise.all([
    getCampaignSchedule(slug),
    getCampaignTotals(slug),
  ]);
  return schedule && totals ? { ...schedule, ...totals } : null;
}

/** The campaign's Stripe Payment Link (card-only QR), once the sync made one. */
export async function getCampaignPaymentLink(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("campaign", `campaign:${slug}`);
  const link = await getLedger()
    ?.getPaymentLink(slug)
    .catch(() => null);
  return link?.active ? { url: link.url } : null;
}
