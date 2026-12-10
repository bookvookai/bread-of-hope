import { CalendarClock, Users } from "lucide-react";
import type { CampaignSchedule, CampaignTotals } from "@/lib/content/campaigns";
import { cn, formatCurrency } from "@/lib/utils";

/**
 * The campaign's dollar progress, GoFundMe style, in the original's look: the
 * percentage riding the end of a thin bar in the campaign colour, Raised and
 * Goal under it; then donors and days left.
 *
 * Dollars only (Stripe + offline). Naira progress lives in the BridgePay
 * widget. `totals` is null while the live figures load (placeholder shown).
 */
export function CampaignProgress({
  title,
  schedule,
  totals,
  accent,
  className,
}: {
  title: string;
  schedule: CampaignSchedule;
  totals: CampaignTotals | null;
  /** Campaign colour: bar and percentage (already darkened for AA). */
  accent: { line: string; text: string };
  className?: string;
}) {
  const loading = totals === null;
  const raised = totals?.raised ?? 0;
  const stats = { ...schedule, raised, donors: totals?.donors ?? 0 };
  const pct =
    stats.goal > 0
      ? Math.min(100, Math.max(0, (raised / stats.goal) * 100))
      : 0;
  const skeleton = (w: string) => (
    <span
      className={cn(
        "inline-block animate-pulse rounded bg-mist align-middle",
        w,
      )}
    />
  );
  const pctLabel = `${Math.floor(pct)}%`;

  return (
    <div className={cn("flex flex-col gap-6", className)}>
      <div>
        <p className="font-display text-[clamp(1.75rem,1.4rem+1vw,2.25rem)] leading-none font-extrabold text-pine">
          {loading ? skeleton("h-8 w-28") : formatCurrency(raised)}
        </p>
        <p className="mt-2 text-sm text-muted">
          raised of{" "}
          <span className="font-semibold text-ink">
            {formatCurrency(stats.goal)}
          </span>{" "}
          goal
        </p>
      </div>

      <div className="relative pt-6">
        <span
          className="absolute top-0 text-[0.8125rem] leading-none font-bold"
          style={{
            left: `${pct}%`,
            translate: `-${pct}% 0`,
            color: accent.text,
          }}
        >
          {loading ? "" : pctLabel}
        </span>
        <div
          role="progressbar"
          aria-label={`${title}: amount raised`}
          aria-valuemin={0}
          aria-valuemax={stats.goal}
          aria-valuenow={loading ? undefined : Math.min(raised, stats.goal)}
          aria-valuetext={
            loading
              ? "Loading amount raised"
              : `${formatCurrency(raised)} raised of ${formatCurrency(stats.goal)} goal`
          }
          aria-busy={loading || undefined}
          className="h-2 overflow-hidden rounded-pill bg-mist"
        >
          <div
            data-reveal="bar"
            suppressHydrationWarning
            className="h-full origin-left rounded-pill"
            style={{ width: `${pct}%`, backgroundColor: accent.line }}
          />
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-4 border-t border-line pt-5">
        <div className="relative flex flex-col-reverse pl-8">
          <dt className="text-sm text-muted">
            {stats.donors === 1 ? "donor" : "donors"}
          </dt>
          <dd className="font-display text-xl font-extrabold text-pine">
            <Users
              aria-hidden="true"
              className="absolute top-1 left-0 size-5 text-red"
            />
            {loading
              ? skeleton("h-5 w-8")
              : stats.donors.toLocaleString("en-US")}
          </dd>
        </div>
        <div className="relative flex flex-col-reverse pl-8">
          <dt className="text-sm text-muted">
            {stats.ended
              ? "campaign status"
              : stats.daysLeft === null
                ? "no end date"
                : stats.daysLeft === 1
                  ? "day left"
                  : "days left"}
          </dt>
          <dd className="font-display text-xl font-extrabold text-pine">
            <CalendarClock
              aria-hidden="true"
              className="absolute top-1 left-0 size-5 text-red"
            />
            {stats.ended
              ? "Ended"
              : stats.daysLeft === null
                ? "Ongoing"
                : stats.daysLeft}
          </dd>
        </div>
      </dl>
    </div>
  );
}
