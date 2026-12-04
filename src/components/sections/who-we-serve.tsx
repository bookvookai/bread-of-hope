import { ThemeIcon } from "@/components/icons/theme-icons";
import { Container } from "@/components/layout/container";
import { CheckCircle } from "@/components/icons/check-circle";
import { Tagline } from "@/components/layout/tagline";
import { MediaImage } from "@/components/media/media-image";
import { CountUp } from "@/components/motion/count-up";
import { Reveal } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";
import type { ImpactStat, Pages } from "@/content/schema";
import { cn } from "@/lib/utils";

type WhoWeServeProps = {
  content: Pages["home"]["whoWeServe"];
  /** The "2+ Years of Serving" figure (from impactStats). */
  years?: ImpactStat;
};

const GOLD = "#fdbe44";

const tones = {
  teal: { icon: "text-teal", blob: "bg-teal" },
  violet: { icon: "text-[#8139e7]", blob: "bg-[#8139e7]" },
} as const;

/**
 * The original home "Who We Serve" block (Paroti "image content" skin 1),
 * rebuilt faithfully and polished:
 *
 * - Collage as on the live site: photo on a pale backing, a small gold square
 *   at its top-left, a gold outline square overlapping its bottom-right, and
 *   the teal "2+ Years of Serving" panel with its slanted corner.
 * - Better: the pieces assemble as the section scrolls in (each from its own
 *   side), the years figure counts up, and hovering the collage nudges the
 *   shapes apart and slowly zooms the photo.
 * - Right side: tagline with red rule, dark-teal heading, the two illustrated
 *   features (original theme icons with their soft colour circles, which
 *   swell on hover), the gold-check list and the button.
 */
export function WhoWeServe({ content, years }: WhoWeServeProps) {
  return (
    <section
      aria-labelledby="who-we-serve-title"
      className="overflow-x-clip bg-white py-20 md:py-28"
    >
      <Container className="grid items-center gap-16 lg:grid-cols-2 lg:gap-14">
        {/* Collage */}
        <div className="group/collage relative mx-auto w-full max-w-[34rem] pb-10 sm:pb-14">
          {/* Pale backing behind the photo (the original's shape-1/shape-4) */}
          <Reveal
            direction="none"
            aria-hidden="true"
            className="absolute inset-x-0 top-12 bottom-0 bg-mist sm:top-14"
          />
          {/* Small gold square, top-left */}
          {/* (Hover motion lives on inner elements: [data-reveal] owns the wrapper's transition.) */}
          <Reveal
            direction="down"
            delay={0.35}
            aria-hidden="true"
            className="absolute top-5 left-3 z-0 sm:top-7 sm:left-5"
          >
            <span
              className="block size-5 transition-[rotate] duration-700 ease-spring group-hover/collage:rotate-45 sm:size-6"
              style={{ backgroundColor: GOLD }}
            />
          </Reveal>
          {/* Photo */}
          <Reveal
            direction="up"
            className="relative z-10 mx-8 overflow-hidden sm:mx-14"
          >
            <MediaImage
              media={content.image}
              sizes="(min-width: 1024px) 28rem, (min-width: 640px) 26rem, 90vw"
              imgClassName="transition-transform duration-[1500ms] ease-out-expo group-hover/collage:scale-105"
            />
          </Reveal>
          {/* Gold outline square, overlapping the photo's bottom-right */}
          <Reveal
            direction="left"
            delay={0.25}
            aria-hidden="true"
            className="absolute right-1 bottom-0 z-20"
          >
            <span
              className="block size-24 border-[5px] transition-transform duration-700 ease-spring group-hover/collage:translate-x-2 group-hover/collage:translate-y-2 sm:size-36 sm:border-[6px]"
              style={{ borderColor: GOLD }}
            />
          </Reveal>
          {/* Teal "2+ Years of Serving" panel with the slanted corner. teal-strong rather than the
              original #138999 so the small white label passes WCAG AA (5.9:1 vs 4.1:1). */}
          {years && (
            <Reveal
              direction="right"
              delay={0.15}
              className="absolute bottom-0 left-0 z-20 lg:-left-6 2xl:-left-16"
            >
              <div className="relative flex items-center gap-3 bg-teal-strong px-5 py-6 text-white transition-transform duration-700 ease-spring group-hover/collage:-translate-x-2 sm:gap-4 sm:px-6 sm:py-10">
                <span className="font-display text-4xl leading-none font-extrabold sm:text-5xl">
                  <CountUp
                    value={years.value}
                    prefix={years.prefix}
                    suffix={years.suffix}
                  />
                </span>
                <span className="max-w-24 text-sm leading-snug font-medium sm:text-base">
                  {years.label.replace(/^years/i, "Years")}
                </span>
                {/* Slanted corner */}
                <span
                  aria-hidden="true"
                  className="absolute bottom-0 left-full -ml-px h-full w-[calc(2rem+1px)] bg-teal-strong [clip-path:polygon(0_0,0_100%,100%_100%)] sm:w-[calc(3.5rem+1px)]"
                />
              </div>
            </Reveal>
          )}
        </div>

        {/* Copy */}
        <div className="flex flex-col">
          <Reveal>
            <Tagline>{content.eyebrow}</Tagline>
          </Reveal>
          <Reveal delay={0.05}>
            <h2
              id="who-we-serve-title"
              className="mt-3 text-section font-extrabold tracking-tight text-pine"
            >
              {content.heading}
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mt-6 max-w-xl text-[1.0625rem] leading-relaxed text-muted">
              {content.body}
            </p>
          </Reveal>

          {content.features.length > 0 && (
            <ul className="mt-10 grid gap-8 sm:grid-cols-2">
              {content.features.map((f, i) => {
                const tone = tones[f.tone];
                return (
                  <Reveal
                    as="li"
                    key={f.title}
                    delay={0.15 + i * 0.1}
                    className="group/feature flex items-center gap-5"
                  >
                    <span className="relative shrink-0">
                      <span
                        aria-hidden="true"
                        className={cn(
                          "absolute -right-2 -bottom-1.5 size-12 rounded-pill opacity-10 transition-[scale,opacity] duration-500 ease-spring group-hover/feature:scale-125 group-hover/feature:opacity-20",
                          tone.blob,
                        )}
                      />
                      <ThemeIcon
                        name={f.themeIcon}
                        className={cn(
                          "relative size-16 transition-transform duration-500 ease-spring group-hover/feature:-rotate-6",
                          tone.icon,
                        )}
                      />
                    </span>
                    <span className="font-display text-xl leading-snug font-bold text-pine">
                      {f.title}
                    </span>
                  </Reveal>
                );
              })}
            </ul>
          )}

          {content.points.length > 0 && (
            <Reveal delay={0.3}>
              <ul className="mt-9 flex flex-col gap-3">
                {content.points.map((point) => (
                  <li key={point} className="flex gap-3 font-medium text-body">
                    <CheckCircle />
                    {point}
                  </li>
                ))}
              </ul>
            </Reveal>
          )}

          <Reveal delay={0.35} className="mt-10">
            <Button href={content.cta.href} variant="primary" size="lg">
              {content.cta.label}
            </Button>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
