import Link from "next/link";
import type { Campaign } from "@/content/schema";
import { MediaImage } from "@/components/media/media-image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ProgressBar } from "@/components/ui/progress-bar";
import { cn, formatCurrency } from "@/lib/utils";

type CampaignCardProps = {
  campaign: Pick<
    Campaign,
    | "slug"
    | "title"
    | "summary"
    | "heroImage"
    | "goalAmount"
    | "categories"
    | "status"
    | "showProgress"
  >;
  /** From the donations ledger (P7); fixtures until then. */
  raised: number;
  donors?: number;
  className?: string;
};

export function CampaignCard({
  campaign,
  raised,
  donors,
  className,
}: CampaignCardProps) {
  const pct = Math.round((raised / campaign.goalAmount) * 100);
  const closed = campaign.status !== "active";
  return (
    <article
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-card bg-white shadow-card transition-shadow duration-300 hover:shadow-lift",
        className,
      )}
    >
      <div className="relative overflow-hidden">
        <MediaImage
          media={{ ...campaign.heroImage, aspect: "3/2" }}
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          imgClassName="transition-transform duration-700 ease-out-expo group-hover:scale-105"
        />
        {campaign.categories[0] && (
          <Badge tone="glass" className="absolute top-4 left-4">
            {campaign.categories[0]}
          </Badge>
        )}
        {closed && (
          <Badge tone="solid" className="absolute top-4 right-4">
            Ended
          </Badge>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-4 p-6">
        <h3 className="font-display text-xl font-extrabold">
          <Link
            href={`/campaigns/${campaign.slug}`}
            className="after:absolute after:inset-0"
          >
            {campaign.title}
          </Link>
        </h3>
        <p className="line-clamp-2 text-muted">{campaign.summary}</p>
        {campaign.showProgress && (
          <div className="mt-auto flex flex-col gap-3">
            <ProgressBar
              value={raised}
              max={campaign.goalAmount}
              label={`${campaign.title}: amount raised`}
              valueText={`${formatCurrency(raised)} raised of ${formatCurrency(campaign.goalAmount)} goal`}
            />
            <div className="flex items-baseline justify-between text-sm">
              <span>
                <span className="font-display text-lg font-extrabold text-ink">
                  {formatCurrency(raised)}
                </span>{" "}
                <span className="text-muted">
                  of {formatCurrency(campaign.goalAmount)}
                </span>
              </span>
              <span className="font-semibold text-red-strong">{pct}%</span>
            </div>
            {donors !== undefined && (
              <p className="text-sm text-muted">{donors} donors</p>
            )}
          </div>
        )}
        {!closed && (
          <Button
            href={`/campaigns/${campaign.slug}#donate`}
            variant="donate"
            size="sm"
            className="relative z-10 mt-2 self-start"
          >
            Donate
          </Button>
        )}
      </div>
    </article>
  );
}
