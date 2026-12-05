"use client";

import useEmblaCarousel from "embla-carousel-react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import {
  Children,
  useCallback,
  useEffect,
  useState,
  useSyncExternalStore,
} from "react";
import { cn } from "@/lib/utils";

type CarouselProps = {
  children: React.ReactNode;
  /** Accessible name, e.g. "Testimonials". */
  label: string;
  /**
   * Width of each slide as Tailwind basis classes, e.g.
   * "basis-[85%] sm:basis-1/2 lg:basis-1/3".
   */
  slideClassName?: string;
  /** Gap between slides (Tailwind padding-left on slides + negative margin on track). */
  gap?: "sm" | "md" | "lg";
  loop?: boolean;
  /**
   * Advance every N seconds. Pauses while hovered or focused, when the tab is
   * hidden, and never runs for reduced-motion users (WCAG 2.2.2).
   */
  autoplay?: number;
  /** Where the prev/next buttons sit. */
  controls?: "top" | "bottom" | "none";
  showDots?: boolean;
  invert?: boolean;
  className?: string;
};

const gaps = {
  sm: { track: "-ml-3", slide: "pl-3" },
  md: { track: "-ml-5", slide: "pl-5" },
  lg: { track: "-ml-8", slide: "pl-8" },
} as const;

/**
 * Swipeable carousel (Embla). Keyboard: arrow keys when focused, plus
 * prev/next buttons and dots. Optional autoplay pauses on hover and focus.
 */
export function Carousel({
  children,
  label,
  slideClassName = "basis-[85%] sm:basis-1/2 lg:basis-1/3",
  gap = "md",
  loop = false,
  autoplay,
  controls = "bottom",
  showDots = true,
  invert = false,
  className,
}: CarouselProps) {
  const [viewportRef, api] = useEmblaCarousel({
    loop,
    align: "start",
    containScroll: "trimSnaps",
  });
  const slides = Children.toArray(children);

  // Embla is an external store: read its state with useSyncExternalStore.
  const subscribe = useCallback(
    (onChange: () => void) => {
      if (!api) return () => {};
      api.on("select", onChange).on("reInit", onChange).on("init", onChange);
      return () => {
        api
          .off("select", onChange)
          .off("reInit", onChange)
          .off("init", onChange);
      };
    },
    [api],
  );
  const selected = useSyncExternalStore(
    subscribe,
    () => api?.selectedScrollSnap() ?? 0,
    () => 0,
  );
  const snapCount = useSyncExternalStore(
    subscribe,
    () => api?.scrollSnapList().length ?? 0,
    () => 0,
  );
  const canPrev = useSyncExternalStore(
    subscribe,
    () => api?.canScrollPrev() ?? false,
    () => false,
  );
  const canNext = useSyncExternalStore(
    subscribe,
    () => api?.canScrollNext() ?? false,
    () => false,
  );

  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const paused = hovered || focused;
  useEffect(() => {
    if (!api || !autoplay || paused) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => {
      if (document.hidden) return;
      if (api.canScrollNext()) api.scrollNext();
      else api.scrollTo(0);
    }, autoplay * 1000);
    return () => window.clearInterval(id);
  }, [api, autoplay, paused]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      api?.scrollPrev();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      api?.scrollNext();
    }
  };

  const navButton = (dir: "prev" | "next") => {
    const disabled = dir === "prev" ? !canPrev : !canNext;
    const Icon = dir === "prev" ? ArrowLeft : ArrowRight;
    return (
      <button
        type="button"
        onClick={() => (dir === "prev" ? api?.scrollPrev() : api?.scrollNext())}
        disabled={disabled}
        aria-label={dir === "prev" ? "Previous slide" : "Next slide"}
        className={cn(
          "grid size-12 place-items-center rounded-pill border-2 transition-colors disabled:opacity-35",
          invert
            ? "border-white/30 text-white enabled:hover:border-amber enabled:hover:bg-amber enabled:hover:text-ink"
            : "border-mist-strong text-ink enabled:hover:border-ink enabled:hover:bg-ink enabled:hover:text-white",
        )}
      >
        <Icon aria-hidden="true" className="size-5" />
      </button>
    );
  };

  const controlsRow = controls !== "none" && (snapCount > 1 || canNext) && (
    <div
      className={cn(
        "flex items-center justify-between gap-6",
        controls === "top" ? "mb-8" : "mt-8",
      )}
    >
      {showDots && snapCount > 1 ? (
        <div
          className="flex flex-wrap items-center gap-0.5"
          role="group"
          aria-label={`${label}: choose slide`}
        >
          {Array.from({ length: snapCount }, (_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => api?.scrollTo(i)}
              aria-label={`Go to slide ${i + 1}`}
              aria-current={i === selected ? "true" : undefined}
              // 24px hit area (WCAG 2.2 target size); the visible dot sits inside.
              className="group/dot grid h-6 min-w-6 place-items-center"
            >
              <span
                aria-hidden="true"
                className={cn(
                  "block h-2.5 rounded-pill transition-all duration-300 ease-out-expo",
                  i === selected
                    ? "w-8 bg-red"
                    : cn(
                        "w-2.5",
                        invert
                          ? "bg-white/30 group-hover/dot:bg-white/60"
                          : "bg-mist-strong group-hover/dot:bg-muted",
                      ),
                )}
              />
            </button>
          ))}
        </div>
      ) : (
        <span />
      )}
      <div className="flex gap-3">
        {navButton("prev")}
        {navButton("next")}
      </div>
    </div>
  );

  return (
    <section
      aria-roledescription="carousel"
      aria-label={label}
      className={cn("relative", className)}
      onMouseEnter={autoplay ? () => setHovered(true) : undefined}
      onMouseLeave={autoplay ? () => setHovered(false) : undefined}
      onFocus={autoplay ? () => setFocused(true) : undefined}
      onBlur={
        autoplay
          ? (e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null))
                setFocused(false);
            }
          : undefined
      }
    >
      {controls === "top" && controlsRow}
      <div
        ref={viewportRef}
        aria-live={autoplay && !paused ? "off" : "polite"}
        className="overflow-hidden"
        tabIndex={0}
        onKeyDown={onKeyDown}
      >
        <div className={cn("flex touch-pan-y", gaps[gap].track)}>
          {slides.map((slide, i) => (
            <div
              key={i}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${slides.length}`}
              className={cn(
                "min-w-0 shrink-0 grow-0",
                gaps[gap].slide,
                slideClassName,
              )}
            >
              {slide}
            </div>
          ))}
        </div>
      </div>
      {controls === "bottom" && controlsRow}
    </section>
  );
}
