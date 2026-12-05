"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { Children, useEffect, useState } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { cn } from "@/lib/utils";

const INTERVAL = 6000;

/**
 * One testimonial at a time, like the original (Swiper, 1 per view, loop,
 * autoplay, pause on hover). All slides share one grid cell, so the box is
 * as tall as the longest quote and nothing jumps when they change.
 * Pauses on hover and keyboard focus; never auto-advances for
 * prefers-reduced-motion. Inactive slides are inert; only the visitor's own
 * changes are announced.
 */
export function TestimonialSlider({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  const slides = Children.toArray(children);
  const count = slides.length;
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const autoplay = !reduce && !hovered && !focused && count > 1;

  useEffect(() => {
    if (!autoplay) return;
    const id = window.setInterval(
      () => setIndex((i) => (i + 1) % count),
      INTERVAL,
    );
    return () => window.clearInterval(id);
  }, [autoplay, count]);

  const step = (d: number) => setIndex((i) => (i + d + count) % count);

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null))
          setFocused(false);
      }}
    >
      <div aria-live={autoplay ? "off" : "polite"} className="grid">
        {slides.map((slide, i) => {
          const active = i === index;
          return (
            <div
              key={i}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${count}`}
              aria-hidden={!active || undefined}
              inert={!active}
              className={cn(
                "transition-[opacity,translate] duration-700 ease-out-expo [grid-area:1/1] motion-reduce:transition-none",
                active
                  ? "translate-x-0 opacity-100"
                  : "pointer-events-none translate-x-6 opacity-0",
              )}
            >
              {slide}
            </div>
          );
        })}
      </div>

      {count > 1 && (
        <div className="flex items-center justify-end gap-3">
          <p className="mr-auto font-display text-sm font-bold tracking-widest text-white/85 tabular-nums lg:mr-2">
            <span className="text-white">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span aria-hidden="true"> / </span>
            <span className="sr-only"> of </span>
            {String(count).padStart(2, "0")}
          </p>
          {[
            { d: -1, label: "Previous testimonial", Icon: ArrowLeft },
            { d: 1, label: "Next testimonial", Icon: ArrowRight },
          ].map(({ d, label: l, Icon }) => (
            <button
              key={d}
              type="button"
              aria-label={l}
              onClick={() => step(d)}
              className="grid size-12 place-items-center rounded-full border-2 border-white/40 text-white transition-[background-color,border-color,color] duration-200 hover:border-white hover:bg-white hover:text-pine focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber"
            >
              <Icon aria-hidden="true" className="size-5" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
