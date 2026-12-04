"use client";

import { Pause, Play } from "lucide-react";
import { useState } from "react";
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
  /** Show the pause/play control (required by WCAG 2.2.2 for informative content). */
  showControl?: boolean;
  controlTone?: "light" | "dark";
  /** Soft edge fade, drawn with static gradient overlays (cheap). Match the section background. */
  fade?: "none" | "white";
};

/**
 * Infinite horizontal scroller (CSS animation, GPU-friendly).
 * Pauses on hover/focus, has a pause button, and stops for reduced motion.
 * Content is duplicated once for a seamless loop; the copy is aria-hidden.
 */
export function Marquee({
  children,
  duration = 40,
  gap = "2rem",
  reverse = false,
  label,
  className,
  showControl = true,
  controlTone = "light",
  fade = "none",
}: MarqueeProps) {
  const [paused, setPaused] = useState(false);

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
          paused && "[animation-play-state:paused]!",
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
      {showControl && (
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-label={
            paused ? `Play ${label} animation` : `Pause ${label} animation`
          }
          aria-pressed={paused}
          className={cn(
            "absolute right-1 bottom-1 z-20 grid size-7 place-items-center rounded-pill opacity-60 transition-opacity hover:opacity-100 focus-visible:opacity-100 motion-reduce:hidden",
            controlTone === "light"
              ? "bg-white/90 text-ink shadow-card"
              : "bg-white/15 text-white",
          )}
        >
          {paused ? (
            <Play className="size-3.5" />
          ) : (
            <Pause className="size-3.5" />
          )}
        </button>
      )}
    </div>
  );
}
