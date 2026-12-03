"use client";

import { m } from "motion/react";
import { duration, ease } from "@/lib/motion";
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

/** Fundraising progress. Fills when scrolled into view; caps visually at 100%. */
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
      <m.div
        data-reveal=""
        className={cn("h-full origin-left rounded-pill", fills[tone])}
        style={{ width: `${pct}%` }}
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, amount: 0.8 }}
        transition={{ duration: duration.slow * 1.5, ease: ease.outExpo }}
      />
    </div>
  );
}
