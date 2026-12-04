import { CheckCircle } from "@/components/icons/check-circle";
import { Container } from "@/components/layout/container";
import { Tagline } from "@/components/layout/tagline";
import { Reveal } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";
import { VideoModal } from "@/components/ui/video-modal";
import type { Pages } from "@/content/schema";

type HopefullPromoProps = { content: Pages["home"]["hopefull"] };

/**
 * Home "Help us build the HopeFull app" band. Not a copy of the original
 * block (by request); it speaks the same language as the other rebuilt
 * sections instead: the tagline with its short rule, the big heading, the
 * gold check list from Who We Serve, square corners, the gold squares around
 * the photo, and the hero's white "Watch Video" button on the video.
 * HopeFull keeps its own violet.
 */
export function HopefullPromo({ content }: HopefullPromoProps) {
  return (
    <section
      aria-labelledby="hopefull-title"
      data-tone="violet"
      className="relative isolate overflow-hidden bg-violet-strong py-16 text-white md:py-24"
    >
      {/* Soft rings, echoing the HopeFull app's round marks */}
      <span
        aria-hidden="true"
        className="absolute -top-40 -right-40 -z-10 size-[30rem] rounded-full border-[3.5rem] border-white/6"
      />
      <span
        aria-hidden="true"
        className="absolute -bottom-24 -left-24 -z-10 size-64 rounded-full bg-white/5"
      />

      <Container className="grid items-center gap-14 lg:grid-cols-2 lg:gap-16">
        <div>
          <Reveal>
            <Tagline invert className="text-white/90">
              {content.eyebrow}
            </Tagline>
          </Reveal>
          <Reveal delay={0.05}>
            <h2
              id="hopefull-title"
              className="mt-3 text-section font-extrabold tracking-tight text-white"
            >
              {content.heading}
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mt-5 max-w-xl text-white/90">{content.body}</p>
          </Reveal>
          {content.points.length > 0 && (
            <Reveal delay={0.15}>
              <ul className="mt-8 flex flex-col gap-3">
                {content.points.map((point) => (
                  <li
                    key={point}
                    className="flex gap-3 font-semibold text-white"
                  >
                    <CheckCircle tick="#7a3bd1" />
                    {point}
                  </li>
                ))}
              </ul>
            </Reveal>
          )}
          <Reveal delay={0.2} className="mt-10">
            <Button href={content.cta.href} variant="light" size="lg" arrow>
              {content.cta.label}
            </Button>
          </Reveal>
        </div>

        {/* Video with the gold squares from Who We Serve */}
        <Reveal delay={0.1} className="relative mx-3 sm:mx-6 lg:mx-0 lg:ml-6">
          <span
            aria-hidden="true"
            className="absolute -top-3 -left-3 size-16 bg-amber sm:-top-5 sm:-left-5 sm:size-24"
          />
          <span
            aria-hidden="true"
            className="absolute -right-3 -bottom-3 size-24 border-[5px] border-amber sm:-right-6 sm:-bottom-6 sm:size-36 sm:border-[6px]"
          />
          <VideoModal
            youtubeId={content.video.youtubeId}
            title={content.video.title}
            poster={{ ...content.video.poster, aspect: "4/3" }}
            label="Watch the HopeFull story"
            className="rounded-none shadow-[0_20px_50px_rgb(0_0_0/0.25)]"
          />
        </Reveal>
      </Container>
    </section>
  );
}
