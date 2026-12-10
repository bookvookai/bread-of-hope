import { Container } from "@/components/layout/container";
import { MediaImage } from "@/components/media/media-image";
import { CountUp } from "@/components/motion/count-up";
import { Reveal } from "@/components/motion/reveal";
import { QuickDonate } from "@/components/sections/quick-donate";
import type { Campaign, Pages } from "@/content/schema";
import { formatCurrency } from "@/lib/utils";

type HopeGiverProps = {
  content: Pages["home"]["giving"];
  /** Largest gift the form accepts (campaign and site limits applied). */
  maxAmount: number;
  turnstileSiteKey?: string;
  campaign: Campaign;
  stats: { raised: number; goal: number } | null;
};

/**
 * The original home "Become a Hope Giver" block (GiveWP totals, Paroti
 * style 1): one card split 50/50, the donation form on deep teal on the left
 * and a photo on the right with "Help us serve more children" and the
 * campaign's progress over a dark fade. On phones the photo comes first.
 *
 * Built on, not replaced: the form is accessible and validates (see
 * QuickDonate); the progress fills and the raised figure counts up as it
 * scrolls in, the percentage tag rides the end of the bar, and the photo
 * slowly zooms on hover.
 */
export function HopeGiver({
  content,
  campaign,
  stats,
  maxAmount,
  turnstileSiteKey,
}: HopeGiverProps) {
  const pct =
    stats && stats.goal > 0
      ? Math.min(100, Math.max(0, (stats.raised / stats.goal) * 100))
      : 0;
  const pctLabel = `${pct.toFixed(1).replace(/\.0$/, "")}%`;
  return (
    <section
      id="give"
      aria-labelledby="give-title"
      className="bg-white py-16 md:py-24"
    >
      <Container>
        <Reveal className="grid shadow-[0_4px_50px_rgb(0_0_0/0.06)] lg:grid-cols-2">
          {/* Form */}
          <div
            data-tone="pine"
            className="order-2 bg-pine px-6 py-12 sm:px-10 lg:order-1 lg:py-16"
          >
            <p className="font-medium text-amber">{content.eyebrow}</p>
            <h2
              id="give-title"
              className="mt-1.5 mb-9 text-[1.8rem] leading-tight font-extrabold text-white"
            >
              {content.heading}
            </h2>
            <QuickDonate
              campaignSlug={campaign.slug}
              campaignTitle={campaign.title}
              amounts={campaign.suggestedAmounts}
              minAmount={campaign.minAmount}
              maxAmount={maxAmount}
              allowRecurring={campaign.allowRecurring}
              turnstileSiteKey={turnstileSiteKey}
              defaultAmount={100}
            />
          </div>

          {/* Photo + progress */}
          <div className="group/give relative order-1 flex min-h-80 flex-col justify-end overflow-hidden text-white lg:order-2 lg:min-h-0">
            <MediaImage
              media={content.image}
              fill
              sizes="(min-width: 1024px) 36rem, 100vw"
              imgClassName="transition-transform duration-[1800ms] ease-out-expo group-hover/give:scale-105"
            />
            <span
              aria-hidden="true"
              className="absolute inset-0 bg-linear-to-t from-black via-black/45 to-transparent"
            />
            <div className="relative px-6 pt-20 pb-8 sm:px-10 lg:px-12 lg:pb-12">
              <h3 className="text-[1.8rem] leading-tight font-extrabold text-white">
                {content.imageHeading}
              </h3>
              <p className="mt-3 max-w-md text-white/90">{content.body}</p>

              {campaign.showProgress && stats && (
                <div className="mt-8">
                  {/* Percentage tag riding the end of the bar */}
                  <div className="relative mb-2 h-6">
                    <span
                      className="absolute bottom-0 -translate-x-1/2 bg-red-strong px-1.5 py-0.5 font-display text-xs font-bold text-white"
                      style={{
                        left: `clamp(1.5rem, ${pct}%, calc(100% - 1.5rem))`,
                      }}
                    >
                      {pctLabel}
                    </span>
                  </div>
                  <div
                    role="progressbar"
                    aria-label={`${campaign.title}: amount raised`}
                    aria-valuemin={0}
                    aria-valuemax={stats.goal}
                    aria-valuenow={Math.min(stats.raised, stats.goal)}
                    aria-valuetext={`${formatCurrency(stats.raised)} raised of ${formatCurrency(stats.goal)} goal`}
                    className="h-1.5 w-full bg-[#eff5f4]"
                  >
                    <div
                      data-reveal="bar"
                      suppressHydrationWarning
                      className="h-full origin-left bg-red-strong"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="mt-3 flex items-baseline justify-between gap-4">
                    <p>
                      <span className="font-display text-xl font-black">
                        <CountUp value={stats.raised} prefix="$" />
                      </span>{" "}
                      <span className="text-sm font-bold">Raised</span>
                    </p>
                    <p>
                      <span className="font-display text-xl font-black">
                        {formatCurrency(stats.goal)}
                      </span>{" "}
                      <span className="text-sm font-bold">Goal</span>
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
