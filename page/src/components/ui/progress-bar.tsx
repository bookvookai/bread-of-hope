import { cn } from "@/lib/utils";

type ProgressBarProps = {
  value: number;
  max: number;
  /** Accessible name, e.g. "Feed a Child: amount raised". */
  label: string;
  /** Human-readable value, e.g. "$3,780 of $15,000". */
  valueText: string;
  tone?: "red" | "teal" | "amber";
  size?: "sm" | "md";
  className?: string;
};

const fills = { red: "bg-red", teal: "bg-teal", amber: "bg-amber" } as const;

/** Fundraising progress. Fills when scrolled into view (CSS, see [data-reveal="bar"]); caps at 100%. */
export function ProgressBar({
  value,
  max,
  label,
  valueText,
  tone = "red",
  size = "md",
  className,
}: ProgressBarProps) {
  const pct = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.min(value, max)}
      aria-valuetext={valueText}
      className={cn(
        "w-full overflow-hidden rounded-pill bg-mist-strong",
        size === "sm" ? "h-1.5" : "h-2.5",
        className,
      )}
    >
      <div
        data-reveal="bar"
        suppressHydrationWarning
        className={cn("h-full origin-left rounded-pill", fills[tone])}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
