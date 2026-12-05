import { cn } from "@/lib/utils";

type MarqueeProps = {
  children: React.ReactNode;
  /** Seconds for one full loop. Longer = calmer. */
  duration?: number;
  /** Gap between items (CSS length). */
  gap?: string;
  reverse?: boolean;
  /** Accessible name for the region, e.g. "Our supporters". */
  label: string;
  className?: string;
  /** Soft edge fade, drawn with static gradient overlays (cheap). Match the section background. */
  fade?: "none" | "white";
};

/**
 * Infinite horizontal scroller (CSS animation, GPU-friendly).
 * Pauses on hover/focus and stops for reduced motion. Pure CSS, so no client JS.
 * Content is duplicated once for a seamless loop; the copy is aria-hidden.
 */
export function Marquee({
  children,
  duration = 40,
  gap = "2rem",
  reverse = false,
  label,
  className,
  fade = "none",
}: MarqueeProps) {
  return (
    <div
      role="region"
      aria-label={label}
      className={cn(
        "group/marquee relative flex items-center overflow-hidden",
        className,
      )}
      style={
        {
          "--marquee-duration": `${duration}s`,
          "--marquee-gap": gap,
        } as React.CSSProperties
      }
    >
      <div
        className={cn(
          // Own GPU layer; no mask-image (masks force a repaint every frame).
          "flex w-max shrink-0 animate-marquee will-change-transform motion-reduce:animate-none",
          "group-focus-within/marquee:[animation-play-state:paused] group-hover/marquee:[animation-play-state:paused]",
          reverse && "[animation-direction:reverse]",
        )}
        style={{ gap }}
      >
        <div className="flex shrink-0 items-center" style={{ gap }}>
          {children}
        </div>
        <div
          className="flex shrink-0 items-center"
          style={{ gap }}
          aria-hidden="true"
          inert
        >
          {children}
        </div>
      </div>
      {fade === "white" && (
        <>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-linear-to-r from-white to-transparent"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-linear-to-l from-white to-transparent"
          />
        </>
      )}
    </div>
  );
}
