import { Marquee } from "@/components/motion/marquee";
import { cn } from "@/lib/utils";

type TickerProps = {
  items: { word: string; subtitle: string }[];
  label: string;
  tone?: "red" | "pine" | "amber";
  className?: string;
};

const toneClasses = {
  red: "bg-red-strong text-white",
  pine: "bg-pine text-white",
  amber: "bg-amber text-ink",
} as const;

/**
 * The programme-page "Word / SUBTITLE" ticker (e.g. "ANYONE · Who can serve?"),
 * as a calm, pausable marquee.
 */
export function Ticker({ items, label, tone = "red", className }: TickerProps) {
  return (
    <div
      data-tone={tone === "amber" ? undefined : tone}
      className={cn("py-5", toneClasses[tone], className)}
    >
      <Marquee
        label={label}
        duration={36}
        gap="3rem"
        controlTone={tone === "amber" ? "light" : "dark"}
      >
        {items.map((item) => (
          <span
            key={`${item.word}-${item.subtitle}`}
            className="flex items-center gap-12"
          >
            <span className="flex items-baseline gap-3 whitespace-nowrap">
              <span className="font-display text-2xl font-extrabold tracking-tight uppercase md:text-3xl">
                {item.subtitle}
              </span>
              <span className="text-sm font-medium">{item.word}</span>
            </span>
            <span aria-hidden="true" className="text-2xl opacity-60">
              ✦
            </span>
          </span>
        ))}
      </Marquee>
    </div>
  );
}
