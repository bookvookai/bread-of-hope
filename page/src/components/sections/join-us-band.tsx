import { Container } from "@/components/layout/container";
import { Tagline } from "@/components/layout/tagline";
import { MediaImage } from "@/components/media/media-image";
import { CountUp } from "@/components/motion/count-up";
import { Reveal } from "@/components/motion/reveal";
import { Stagger, StaggerItem } from "@/components/motion/stagger";
import { Button } from "@/components/ui/button";
import type { ImpactStat, MediaRef, Pages } from "@/content/schema";

/** Accent per figure (the theme's counter colours: orange, gold, teal, violet). */
const ACCENTS = ["#df5311", "#fdbe44", "#138999", "#8139e7"] as const;

/** The live About card's shorter labels. */
const SHORT_LABELS: Partial<Record<string, string>> = {
  childrenBackToSchool: "Children off the street",
};

/**
 * The original About "We're here to bring Hope" band: a deep-teal panel with
 * the centred call to action and Donate button, and a white card of four
 * figures overlapping its bottom edge.
 *
 * Built on: a real photo glows faintly through the teal (the live page's
 * background image is broken), the figures count up, and each figure has a
 * coloured cap that widens on hover.
 */
export function JoinUsBand({
  cta,
  stats,
  image,
}: {
  cta: Pages["about"]["cta"];
  stats: ImpactStat[];
  image?: MediaRef;
}) {
  return (
    <section aria-labelledby="join-us-title" className="bg-white">
      <div className="relative isolate overflow-hidden bg-pine text-white">
        {image && (
          <div aria-hidden="true" className="absolute inset-0 -z-10">
            <MediaImage
              media={{ ...image, alt: "" }}
              fill
              sizes="100vw"
              imgClassName="grayscale"
            />
            <div className="absolute inset-0 bg-pine/90" />
          </div>
        )}
        <Container className="flex flex-col items-center pt-20 pb-40 text-center md:pt-24 md:pb-44">
          <Reveal>
            {cta.eyebrow && (
              <Tagline invert className="text-lg">
                {cta.eyebrow}
              </Tagline>
            )}
          </Reveal>
          <Reveal delay={0.05}>
            <h2
              id="join-us-title"
              className="mt-4 max-w-3xl text-section font-extrabold tracking-tight text-white"
            >
              {cta.heading}
            </h2>
          </Reveal>
          <Reveal
            delay={0.1}
            className="mt-9 flex flex-wrap justify-center gap-3"
          >
            <Button href={cta.primary.href} variant="donate" size="lg">
              {cta.primary.label}
            </Button>
            {cta.secondary && (
              <Button
                href={cta.secondary.href}
                variant="outline-light"
                size="lg"
              >
                {cta.secondary.label}
              </Button>
            )}
          </Reveal>
        </Container>
      </div>

      {stats.length > 0 && (
        <Container className="relative z-10 -mt-24 md:-mt-28">
          <Stagger
            as="dl"
            stagger={0.1}
            className="grid grid-cols-2 bg-white px-4 py-10 shadow-[0_30px_60px_-30px_rgb(12_42_47/0.35)] md:px-8 md:py-12 lg:grid-cols-4"
          >
            {stats.map((s, i) => (
              <StaggerItem
                key={s.key}
                className="group/fig relative flex flex-col items-center px-4 py-5 text-center lg:border-l lg:border-line lg:first:border-l-0"
              >
                <span
                  aria-hidden="true"
                  className="mb-4 h-1 w-8 rounded-pill transition-[width] duration-500 ease-spring group-hover/fig:w-14"
                  style={{ backgroundColor: ACCENTS[i % ACCENTS.length] }}
                />
                <dt className="order-last mt-2 text-base text-muted">
                  {SHORT_LABELS[s.key] ?? s.label}
                </dt>
                <dd className="font-display text-[clamp(2.25rem,1.8rem+1.4vw,3rem)] leading-none font-extrabold tracking-tight text-pine tabular-nums">
                  <CountUp
                    value={s.value}
                    prefix={s.prefix}
                    suffix={s.suffix}
                  />
                </dd>
              </StaggerItem>
            ))}
          </Stagger>
        </Container>
      )}
    </section>
  );
}
