import { connection } from "next/server";
import { Suspense } from "react";
import { CampaignCard } from "@/components/cards/campaign-card";
import type { Campaign } from "@/content/schema";
import { getCampaignTotals } from "@/lib/content/campaigns";

type Props = { campaign: Campaign; className?: string };

async function WithTotals({ campaign, className }: Props) {
  await connection(); // request-time: never baked into the prebuilt page
  const totals = await getCampaignTotals(campaign.slug);
  return (
    <CampaignCard
      campaign={campaign}
      raised={totals?.raised ?? 0}
      className={className}
    />
  );
}

/**
 * A campaign card whose raised figure is read per request (fresh after every
 * gift). The card itself is in the prebuilt page; only the figure streams in.
 */
export function LiveCampaignCard({ campaign, className }: Props) {
  return (
    <Suspense
      fallback={
        <CampaignCard campaign={campaign} raised={null} className={className} />
      }
    >
      <WithTotals campaign={campaign} className={className} />
    </Suspense>
  );
}
