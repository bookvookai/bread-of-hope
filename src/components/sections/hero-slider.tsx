"use client";

import { Pause, Play } from "lucide-react";
import { Fragment, useEffect, useState, useSyncExternalStore } from "react";
import { Container } from "@/components/layout/container";
import { MediaImage } from "@/components/media/media-image";
import { Button } from "@/components/ui/button";
import { VideoButton } from "@/components/ui/video-modal";
import type { Pages } from "@/content/schema";
import { cn } from "@/lib/utils";

type Hero = Pages["home"]["hero"];

/**
 * The home hero, rebuilt from the original Slider Revolution carousel:
 * full-width teal-tinted photos, alternating headlines, "Discover more" +
 * "Watch Video", and the centred "...sparks HOPE" slide.
 *
 * Modernised underneath:
 * - Slide 1 is server-rendered and visible immediately (it is the LCP), and
 *   its text never animates in. Later slides cross-fade in with a short rise.
 * - WCAG 2.2.2: a visible pause/play button; it also pauses on hover and
 *   keyboard focus, and never auto-rotates for prefers-reduced-motion.
 * - Inactive slides are `inert` + hidden from assistive tech; the live
 *   region only announces changes the visitor makes (not auto-rotation).
 * - One stable <h1> (slide 1); the other slides use <h2>.
 */
const reducedMotionQuery = "(prefers-reduced-motion: reduce)";
const subscribeReducedMotion = (onChange: () => void) => {
  const mq = window.matchMedia(reducedMotionQuery);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
};
/** prefers-reduced-motion without pulling an animation library onto the page. */
function useReducedMotion() {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(reducedMotionQuery).matches,
    () => false,
  );
}

export function HeroSlider({ hero }: { hero: Hero }) {
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [rotated, setRotated] = useState(false);
  const count = hero.slides.length;
  const autoplay = playing && !reduce && !hovered && !focused && count > 1;

  useEffect(() => {
    if (!autoplay) return;
    const id = window.setInterval(() => {
      setRotated(true);
      setIndex((i) => (i + 1) % count);
    }, hero.interval * 1000);
    return () => window.clearInterval(id);
  }, [autoplay, count, hero.interval]);

  const goTo = (i: number) => {
    setRotated(true);
    setIndex(i);
  };

  return (
    <section
      aria-roledescription="carousel"
      aria-label={hero.label}
      data-tone="pine"
      className="relative isolate h-[clamp(34rem,82svh,46rem)] overflow-hidden bg-pine-deep text-white"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null))
          setFocused(false);
      }}
    >
      <div aria-live={autoplay ? "off" : "polite"} className="absolute inset-0">
        {hero.slides.map((slide, i) => {
          const active = i === index;
          const Heading = i === 0 ? "h1" : "h2";
          const animate = rotated && active && !reduce;
          return (
            <div
              key={slide.image.slot}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${count}`}
              aria-hidden={!active || undefined}
              inert={!active}
              data-active={active || undefined}
              className={cn(
                // Inactive slides end up `invisible`, so the browser stops compositing them.
                "group/slide absolute inset-0 transition-[opacity,visibility] duration-1000 ease-out-expo",
                active ? "visible z-10 opacity-100" : "invisible z-0 opacity-0",
              )}
            >
              {/* Background photo with the original's teal tint (plain overlay: blend modes are expensive to animate) */}
              <div
                className={cn(
                  "absolute inset-0 transition-transform ease-linear",
                  active && !reduce
                    ? "scale-100 duration-[8000ms]"
                    : "scale-110 duration-0",
                )}
              >
                <MediaImage
                  media={{ ...slide.image, alt: "" }}
                  fill
                  preload={i === 0}
                  sizes="100vw"
                />
              </div>
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-teal-deep/60"
              />
              <div
                aria-hidden="true"
                className={cn(
                  "absolute inset-0",
                  slide.layout === "spark"
                    ? "bg-radial from-pine-deep/10 to-pine-deep/55"
                    : "bg-linear-to-r from-pine-deep/70 via-pine-deep/25 to-transparent",
                )}
              />

              <Container
                className={cn(
                  "relative flex h-full flex-col justify-center gap-6 pb-16",
                  slide.layout === "spark" && "items-center text-center",
                )}
              >
                {slide.layout === "spark" ? (
                  <SparkContent
                    slide={slide}
                    Heading={Heading}
                    animate={animate}
                  />
                ) : (
                  <StandardContent
                    slide={slide}
                    Heading={Heading}
                    animate={animate}
                  />
                )}
              </Container>
            </div>
          );
        })}
      </div>

      {/* Controls */}
      {count > 1 && (
        <Container className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-center justify-between pb-6 md:pb-8">
          <div
            className="pointer-events-auto flex items-center gap-1"
            role="group"
            aria-label="Choose slide"
          >
            {hero.slides.map((slide, i) => (
              <button
                key={slide.image.slot}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Show slide ${i + 1}: ${slide.layout === "spark" ? [...(slide.kicker ?? []), slide.heading].join(" ") : slide.heading}`}
                aria-current={i === index ? "true" : undefined}
                className="group/dot grid h-8 min-w-8 place-items-center"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "block h-1.5 rounded-pill transition-all duration-500 ease-out-expo",
                    i === index
                      ? "w-10 bg-amber"
                      : "w-4 bg-white/45 group-hover/dot:bg-white/80",
                  )}
                />
              </button>
            ))}
          </div>
          {!reduce && (
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? "Pause slideshow" : "Play slideshow"}
              className="pointer-events-auto grid size-11 place-items-center rounded-pill border-2 border-white/40 text-white transition-colors hover:border-white hover:bg-white hover:text-ink"
            >
              {playing ? (
                <Pause aria-hidden="true" className="size-4" />
              ) : (
                <Play aria-hidden="true" className="size-4 translate-x-px" />
              )}
            </button>
          )}
        </Container>
      )}
    </section>
  );
}

type Slide = Hero["slides"][number];
type ContentProps = { slide: Slide; Heading: "h1" | "h2"; animate: boolean };

/** Text rises in when a slide becomes active (not on first load). */
const rise = (animate: boolean, delay: string) =>
  cn(
    animate &&
      "motion-safe:animate-[hero-rise_900ms_var(--ease-out-expo)_both]",
    animate && delay,
  );

function HeartDoodle({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 44"
      aria-hidden="true"
      className={cn("text-amber", className)}
      fill="none"
    >
      <path
        d="M24 40C14 32 4 25 4 14.5 4 8.5 8.6 4 14.2 4c4.3 0 7.4 2.5 9.8 6.3C26.4 6.5 29.5 4 33.8 4 39.4 4 44 8.5 44 14.5 44 25 34 32 24 40Z"
        fill="currentColor"
      />
      <path
        d="M13 13.5c.8-2.6 2.8-4.2 5.3-4.4"
        stroke="white"
        strokeOpacity=".6"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function StandardContent({ slide, Heading, animate }: ContentProps) {
  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <HeartDoodle
        className={cn(
          "size-10 -rotate-12",
          rise(animate, "[animation-delay:0ms]"),
        )}
      />
      <Heading
        className={cn(
          "text-display font-extrabold text-white",
          rise(animate, "[animation-delay:80ms]"),
        )}
      >
        {slide.heading}
      </Heading>
      {slide.lead && (
        <p
          className={cn(
            "max-w-xl text-lead text-white",
            rise(animate, "[animation-delay:180ms]"),
          )}
        >
          {slide.lead}
        </p>
      )}
      <div
        className={cn(
          "flex flex-wrap items-center gap-x-7 gap-y-4",
          rise(animate, "[animation-delay:280ms]"),
        )}
      >
        <Button href={slide.cta.href} variant="primary" size="lg" arrow>
          {slide.cta.label}
        </Button>
        {slide.video && (
          <VideoButton
            youtubeId={slide.video.youtubeId}
            title={slide.video.title}
            label="Watch Video"
          />
        )}
      </div>
    </div>
  );
}

/** "EVERY KIND ACT TOWARDS / A CHILD SPARKS / HOPE", with the gold heart inside the O. */
function SparkContent({ slide, Heading, animate }: ContentProps) {
  // Keep the real casing in the DOM (CSS uppercases it) so screen readers say "Hope".
  const word = slide.heading;
  const o = word.toUpperCase().indexOf("O");
  return (
    <>
      <Heading className="flex flex-col items-center gap-2 text-white">
        {slide.kicker?.map((line, i) => (
          <span
            key={line}
            className={cn(
              "font-display text-[clamp(1.5rem,3.4vw,2.75rem)] leading-tight font-semibold tracking-[0.04em] uppercase",
              rise(
                animate,
                i === 0 ? "[animation-delay:0ms]" : "[animation-delay:90ms]",
              ),
            )}
          >
            {line}
          </span>
        ))}
        <span
          className={cn(
            "font-display text-[clamp(5.5rem,16vw,11rem)] leading-[0.95] font-extrabold tracking-[0.06em] uppercase",
            rise(animate, "[animation-delay:200ms]"),
          )}
        >
          {o >= 0 ? (
            <>
              {word.slice(0, o)}
              <span className="relative inline-block">
                {word[o]}
                <HeartDoodle className="absolute top-1/2 left-1/2 size-[0.28em] -translate-x-1/2 -translate-y-1/2" />
              </span>
              {word.slice(o + 1)}
            </>
          ) : (
            <Fragment>{word}</Fragment>
          )}
        </span>
      </Heading>
      <div
        className={cn(
          "flex flex-wrap items-center justify-center gap-x-7 gap-y-4",
          rise(animate, "[animation-delay:320ms]"),
        )}
      >
        <Button href={slide.cta.href} variant="primary" size="lg" arrow>
          {slide.cta.label}
        </Button>
        {slide.video && (
          <VideoButton
            youtubeId={slide.video.youtubeId}
            title={slide.video.title}
            label="Watch Video"
          />
        )}
      </div>
    </>
  );
}
