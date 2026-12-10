"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Fragment, useEffect, useState } from "react";
import { Container } from "@/components/layout/container";
import { MediaImage } from "@/components/media/media-image";
import { Button } from "@/components/ui/button";
import { VideoButton } from "@/components/ui/video-modal";
import type { Pages } from "@/content/schema";
import { useReducedMotion } from "@/lib/use-reduced-motion";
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
 * - Auto-rotates, pausing on hover and keyboard focus; never auto-rotates
 *   for prefers-reduced-motion. (No pause button, by request.)
 * - Inactive slides are `inert` + hidden from assistive tech; the live
 *   region only announces changes the visitor makes (not auto-rotation).
 * - One stable <h1> (slide 1); the other slides use <h2>.
 */
export function HeroSlider({ hero }: { hero: Hero }) {
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [rotated, setRotated] = useState(false);
  const count = hero.slides.length;
  const autoplay = !reduce && !hovered && !focused && count > 1;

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
      className="group/hero relative isolate h-[max(32rem,calc(100svh-7rem-1px))] overflow-hidden bg-pine-deep text-white lg:h-[max(34rem,calc(100svh-7.5rem-1px))]"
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
                "group/slide absolute inset-0 isolate transition-[opacity,visibility] duration-1000 ease-out-expo",
                active ? "visible z-10 opacity-100" : "invisible z-0 opacity-0",
              )}
            >
              {/*
                Background photo in the original's teal duotone, made here so
                editors can upload any colour photo: black-and-white, then
                coloured teal (blend), then darkened for the headline.
              */}
              <div
                className={cn(
                  "absolute inset-0 grayscale transition-transform ease-linear",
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
                className="absolute inset-0 bg-teal mix-blend-color"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-teal-deep/40"
              />
              <div
                aria-hidden="true"
                className={cn(
                  "absolute inset-0",
                  slide.layout === "spark"
                    ? "bg-radial from-pine-deep/5 to-pine-deep/40"
                    : "bg-linear-to-r from-pine-deep/55 via-pine-deep/15 to-transparent",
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
                    spin={active && !reduce}
                  />
                ) : (
                  <StandardContent
                    slide={slide}
                    Heading={Heading}
                    animate={animate}
                    spin={active && !reduce}
                  />
                )}
              </Container>
            </div>
          );
        })}
      </div>

      {/* Previous/next arrows: appear on hover (and keyboard focus), like the original. Hidden on phones; swipe-free dots remain. */}
      {count > 1 &&
        (
          [
            ["prev", -1, ChevronLeft, "left-3 xl:left-5"],
            ["next", 1, ChevronRight, "right-3 xl:right-5"],
          ] as const
        ).map(([dir, step, Icon, side]) => (
          <button
            key={dir}
            type="button"
            onClick={() => goTo((index + step + count) % count)}
            aria-label={dir === "prev" ? "Previous slide" : "Next slide"}
            className={cn(
              "absolute top-1/2 z-20 hidden size-15 -translate-y-1/2 place-items-center rounded-pill bg-ink/75 text-white opacity-0 transition-[opacity,background-color] duration-300 group-hover/hero:opacity-100 hover:bg-ink focus-visible:opacity-100 lg:grid",
              side,
            )}
          >
            <Icon aria-hidden="true" className="size-7" strokeWidth={1.75} />
          </button>
        ))}

      {/* Controls */}
      {count > 1 && (
        <Container className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-center pb-6 md:pb-8">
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
        </Container>
      )}
    </section>
  );
}

type Slide = Hero["slides"][number];
type ContentProps = {
  slide: Slide;
  Heading: "h1" | "h2";
  animate: boolean;
  /** Spin the heart in (each time the slide becomes active). */
  spin: boolean;
};

/** Text rises in when a slide becomes active (not on first load). */
const rise = (animate: boolean, delay: string) =>
  cn(
    animate &&
      "motion-safe:animate-[hero-rise_900ms_var(--ease-out-expo)_both]",
    animate && delay,
  );

/**
 * The original's gold heart (Slider Revolution layer-1.png, 41×43),
 * redrawn as SVG so it stays crisp at any size.
 */
function Heart({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 41 43"
      aria-hidden="true"
      className={cn("pointer-events-none", className)}
    >
      <path
        fill="#fdbe44"
        d="M3.5.3C1 .3 0 2 0 4.5 0 11 1.5 20 4.5 27.5 8 35 14 41.5 19.5 42.8c5 1 11.5-6.3 16-13.8C39 23 41 17 41 11.5 41 6.5 38 4 33.5 4c-5 0-9 4.5-11.5 10l-2.5 6c-1-5.5-3.5-11-7-15C10 2 7 .3 3.5.3Z"
      />
    </svg>
  );
}

const spinIn = (spin: boolean) =>
  cn(spin && "animate-[heart-spin_700ms_var(--ease-spring)_500ms_both]");

/** Headline with the heart sitting on the first "i" in place of its dot, like the original. */
function HeartOnI({ text, spin }: { text: string; spin: boolean }) {
  const k = text.indexOf("i");
  if (k < 0) return text;
  return (
    <>
      {text.slice(0, k)}
      <span className="relative">
        i
        <Heart
          className={cn(
            "absolute bottom-[0.86em] left-[52%] w-[0.42em] -translate-x-1/2",
            spinIn(spin),
          )}
        />
      </span>
      {text.slice(k + 1)}
    </>
  );
}

/** Round white play button + "Watch Video" in the original's script face. */
function WatchVideo({ video }: { video: NonNullable<Slide["video"]> }) {
  return (
    <VideoButton
      youtubeId={video.youtubeId}
      title={video.title}
      label="Watch Video"
    />
  );
}

function StandardContent({ slide, Heading, animate, spin }: ContentProps) {
  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <Heading
        className={cn(
          "text-display font-extrabold text-white",
          rise(animate, "[animation-delay:80ms]"),
        )}
      >
        <HeartOnI text={slide.heading} spin={spin} />
      </Heading>
      {slide.lead && (
        <p
          className={cn(
            "max-w-xl text-lg leading-relaxed font-medium text-white md:text-xl",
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
        {slide.video && <WatchVideo video={slide.video} />}
      </div>
    </div>
  );
}

/** "EVERY KIND ACT TOWARDS / A CHILD SPARKS / HOPE", with the gold heart inside the O. */
function SparkContent({ slide, Heading, animate, spin }: ContentProps) {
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
                <Heart
                  className={cn(
                    "absolute top-1/2 left-1/2 w-[0.29em] -translate-x-1/2 -translate-y-1/2",
                    spinIn(spin),
                  )}
                />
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
        {slide.video && <WatchVideo video={slide.video} />}
      </div>
    </>
  );
}
