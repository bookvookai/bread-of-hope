import { Camera } from "lucide-react";
import Link from "next/link";
import type { Campaign } from "@/content/schema";
import { MediaImage } from "@/components/media/media-image";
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
    | "gallery"
  > &
    Partial<Pick<Campaign, "accent">>;
  /** Dollars raised (ledger + offline). `null` while it loads: placeholder. */
  raised: number | null;
  donors?: number;
  className?: string;
};

/**
 * The original's campaign colours, kept for the rule, the bar and the tag
 * background, with a darker shade wherever the colour carries small text
 * (white on the tag, or the percentage on white) so it passes WCAG AA.
 */
export const CAMPAIGN_ACCENTS = {
  red: { line: "#e93624", tag: "#d02b1a", on: "#ffffff", text: "#d02b1a" },
  orange: { line: "#df5311", tag: "#c2470e", on: "#ffffff", text: "#c2470e" },
  green: { line: "#17a714", tag: "#13870f", on: "#ffffff", text: "#13870f" },
  gold: { line: "#f1a91c", tag: "#f1a91c", on: "#000a0c", text: "#8a5a00" },
} as const;

/**
 * The original campaign card (GiveWP "give-block", Paroti style): photo with a
 * coloured rule along its bottom edge, the category tag in that colour over a
 * dark fade, photo count on the right; then the title, a short summary, and
 * the progress (percentage riding the end of the bar, Raised and Goal).
 *
 * Built on, not replaced: the whole card is one link, it lifts and the photo
 * zooms on hover, the bar fills as it scrolls in, and colours with small text
 * on them are darkened enough to read.
 */
export function CampaignCard({
  campaign,
  raised,
  donors,
  className,
}: CampaignCardProps) {
  const loading = raised === null;
  const amount = raised ?? 0;
  const pct =
    campaign.goalAmount > 0
      ? Math.min(100, Math.max(0, (amount / campaign.goalAmount) * 100))
      : 0;
  const pctLabel = `${pct.toFixed(1).replace(/\.0$/, "")}%`;
  const closed = campaign.status !== "active";
  const accent = CAMPAIGN_ACCENTS[campaign.accent ?? "orange"];
  const category = campaign.categories[0] ?? "Campaign";
  const photos = campaign.gallery.length;

  return (
    <article
      style={
        {
          "--accent-line": accent.line,
          "--accent-tag": accent.tag,
          "--accent-on": accent.on,
          "--accent-text": accent.text,
        } as React.CSSProperties
      }
      className={cn(
        "group relative flex h-full flex-col bg-white shadow-[0_0_20px_rgb(0_0_0/0.07)] transition-[translate,box-shadow] duration-300 ease-out-expo hover:-translate-y-1.5 hover:shadow-lift",
        className,
      )}
    >
      <div className="relative overflow-hidden border-b-[3px] border-(--accent-line)">
        <MediaImage
          media={{ ...campaign.heroImage, aspect: "4/3" }}
          sizes="(min-width: 1024px) 24rem, (min-width: 640px) 50vw, 100vw"
          imgClassName="transition-transform duration-700 ease-out-expo group-hover:scale-105"
        />
        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between bg-linear-to-t from-[#1b1f2e] to-transparent pt-12 pr-3">
          <p className="bg-(--accent-tag) px-5 py-2 text-[0.6875rem] leading-none font-bold tracking-[0.18em] text-(--accent-on) uppercase">
            {category}
          </p>
          {photos > 0 && (
            <p className="relative mb-1.5 text-white">
              <Camera aria-hidden="true" className="size-5.5" />
              <span className="absolute -top-1.5 -right-2 grid size-4 place-items-center rounded-full bg-red-strong text-[0.625rem] leading-none font-bold">
                <span aria-hidden="true">{photos}</span>
              </span>
              <span className="sr-only">
                {photos} {photos === 1 ? "photo" : "photos"}
              </span>
            </p>
          )}
        </div>
        {closed && (
          <p className="absolute top-4 right-4 bg-ink px-3 py-1.5 text-xs font-bold tracking-wider text-white uppercase">
            Ended
          </p>
        )}
      </div>

      <div className="flex flex-1 flex-col px-6 py-7 lg:px-8">
        <h3 className="text-[1.375rem] leading-[1.35] font-extrabold text-pine transition-colors duration-200 group-hover:text-red-strong">
          <Link
            href={`/campaigns/${campaign.slug}`}
            className="after:absolute after:inset-0 focus-visible:outline-none after:focus-visible:outline-2 after:focus-visible:outline-offset-4 after:focus-visible:outline-teal-strong"
          >
            {campaign.title}
          </Link>
        </h3>
        <p className="mt-3 line-clamp-2 text-[0.9375rem] leading-7 text-muted">
          {campaign.summary}
        </p>

        {campaign.showProgress && (
          <div className="mt-auto">
            <div className="mt-5 border-t border-line pt-9">
              <div className="relative">
                {/* Percentage riding the end of the bar */}
                <span
                  className="absolute bottom-full mb-2 text-[0.8125rem] leading-none font-bold text-(--accent-text)"
                  style={{ left: `${pct}%`, translate: `-${pct}% 0` }}
                >
                  {loading ? "" : pctLabel}
                </span>
                <div
                  role="progressbar"
                  aria-label={`${campaign.title}: amount raised`}
                  aria-valuemin={0}
                  aria-valuemax={campaign.goalAmount}
                  aria-valuenow={
                    loading ? undefined : Math.min(amount, campaign.goalAmount)
                  }
                  aria-valuetext={
                    loading
                      ? "Loading amount raised"
                      : `${formatCurrency(amount)} raised of ${formatCurrency(campaign.goalAmount)} goal`
                  }
                  aria-busy={loading || undefined}
                  className="h-1.5 overflow-hidden rounded-pill bg-mist"
                >
                  <div
                    data-reveal="bar"
                    suppressHydrationWarning
                    className="h-full origin-left rounded-pill bg-(--accent-line)"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            </div>
            {/* Label above the figure, so two five-figure sums fit side by side. */}
            <div className="mt-4 grid grid-cols-2 gap-x-4">
              <p className="flex flex-col">
                <span className="text-sm text-muted">Raised</span>
                <span className="text-lg font-bold text-pine tabular-nums">
                  {loading ? (
                    <span className="inline-block h-4 w-12 animate-pulse rounded bg-mist align-middle" />
                  ) : (
                    formatCurrency(amount)
                  )}
                </span>
              </p>
              <p className="flex flex-col text-right">
                <span className="text-sm text-muted">Goal</span>
                <span className="text-lg font-bold text-pine tabular-nums">
                  {formatCurrency(campaign.goalAmount)}
                </span>
              </p>
            </div>
            {donors !== undefined && (
              <p className="mt-2 text-sm text-muted">{donors} donors</p>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
