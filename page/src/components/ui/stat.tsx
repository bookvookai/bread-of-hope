import { CountUp } from "@/components/motion/count-up";
import { cn } from "@/lib/utils";

type StatProps = {
  value: number;
  label: string;
  prefix?: string;
  suffix?: string;
  icon?: React.ReactNode;
  tone?: "light" | "dark";
  /** Shown as a footnote marker in development while the figure is unconfirmed. */
  unconfirmed?: boolean;
  className?: string;
};

/** Big animated number + label. Values come from `impactStats` only. */
export function Stat({
  value,
  label,
  prefix,
  suffix,
  icon,
  tone = "light",
  unconfirmed,
  className,
}: StatProps) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      {icon && (
        <span
          aria-hidden="true"
          className={cn(
            "mb-2 grid size-12 place-items-center rounded-2xl",
            tone === "dark" ? "bg-white/10 text-amber" : "bg-red-soft text-red",
          )}
        >
          {icon}
        </span>
      )}
      <span
        className={cn(
          "font-display text-h1 font-extrabold",
          tone === "dark" ? "text-white" : "text-ink",
        )}
      >
        <CountUp value={value} prefix={prefix} suffix={suffix} />
        {unconfirmed && process.env.NODE_ENV === "development" && (
          <sup
            title="Unconfirmed: awaiting client (REBUILD-PLAN §5.1)"
            className="ml-1 text-sm text-amber"
          >
            ?
          </sup>
        )}
      </span>
      <span
        className={cn(
          "text-[0.9375rem] font-medium",
          tone === "dark" ? "text-white/75" : "text-muted",
        )}
      >
        {label}
      </span>
    </div>
  );
}
