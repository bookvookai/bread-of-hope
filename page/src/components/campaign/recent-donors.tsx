import { Heart } from "lucide-react";
import type { CampaignStats } from "@/lib/content/campaigns";
import { formatCurrency } from "@/lib/utils";

const ago = (iso: string, now: number) => {
  const hours = Math.max(0, Math.round((now - Date.parse(iso)) / 3_600_000));
  if (hours < 1) return "just now";
  if (hours < 24) return `${hours} ${hours === 1 ? "hour" : "hours"} ago`;
  const days = Math.round(hours / 24);
  return `${days} ${days === 1 ? "day" : "days"} ago`;
};

/**
 * Recent donors ("Ada O. · $50 · 2 hours ago"). Shown only when the campaign
 * turns the donor wall on (off by default until Bread of Hope decides).
 */
export function RecentDonors({
  donors,
  asOf,
}: {
  donors: CampaignStats["recentDonors"];
  /** Time the stats were computed, so "2 hours ago" matches the cache. */
  asOf: number;
}) {
  if (donors.length === 0) return null;
  return (
    <section aria-labelledby="recent-donors" className="bg-mist p-7">
      <h2
        id="recent-donors"
        className="mb-5 font-display text-sm font-bold tracking-[0.14em] text-pine uppercase after:mt-3 after:block after:h-0.5 after:w-8 after:bg-red"
      >
        Recent donors
      </h2>
      <ul className="flex flex-col divide-y divide-line">
        {donors.map((d, i) => (
          <li key={i} className="flex items-center gap-3 py-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white text-red">
              <Heart aria-hidden="true" className="size-4 fill-current" />
            </span>
            <span className="flex flex-1 flex-col">
              <span className="font-semibold text-ink">{d.name}</span>
              <span className="text-xs text-muted">{ago(d.at, asOf)}</span>
            </span>
            <span className="font-display font-bold text-pine">
              {formatCurrency(d.amount)}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
