import { Reveal } from "@/components/motion/reveal";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import type { Pages } from "@/content/schema";

/**
 * The original's pale-teal mission band ("Our Mission is to Serve Children
 * in Underserved Communities" + About us), centred.
 *
 * Built on: the heading is deep pine instead of white-on-pale (which failed
 * contrast), soft rings in the brand teal frame it, and a Donate button sits
 * beside About us.
 */
export function MissionBand({
  content,
}: {
  content: Pages["programs"]["mission"];
}) {
  return (
    <section
      aria-labelledby="mission-band-title"
      data-tone="white"
      className="relative isolate overflow-hidden bg-teal-soft py-20 md:py-28"
    >
      <div
        aria-hidden="true"
        className="absolute -top-40 -left-32 -z-10 size-[26rem] rounded-full border-[3.5rem] border-teal/10"
      />
      <div
        aria-hidden="true"
        className="absolute -right-24 -bottom-48 -z-10 size-[30rem] rounded-full bg-teal/8"
      />
      <Container>
        <Reveal className="mx-auto flex max-w-4xl flex-col items-center text-center">
          {content.eyebrow && (
            <p className="font-display text-sm font-bold tracking-[0.18em] text-teal-strong uppercase">
              {content.eyebrow}
            </p>
          )}
          <h2
            id="mission-band-title"
            className="mt-4 text-[clamp(2rem,1.4rem+2.4vw,3.25rem)] leading-[1.12] font-extrabold text-pine"
          >
            {content.heading}
          </h2>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <Button href={content.primary.href} size="lg" arrow>
              {content.primary.label}
            </Button>
            {content.secondary && (
              <Button href={content.secondary.href} variant="outline" size="lg">
                {content.secondary.label}
              </Button>
            )}
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
