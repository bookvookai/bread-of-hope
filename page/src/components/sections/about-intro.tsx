import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { CheckCircle } from "@/components/icons/check-circle";
import { Container } from "@/components/layout/container";
import { Tagline } from "@/components/layout/tagline";
import { MediaImage } from "@/components/media/media-image";
import { Reveal } from "@/components/motion/reveal";
import { VideoModal } from "@/components/ui/video-modal";
import type { Pages } from "@/content/schema";

const GOLD = "#fdbe44";

/**
 * The original About opener (Paroti "about" skin): a two-photo collage with a
 * gold bar, then the tagline, the "Only one mission" heading, two tick chips,
 * the mission statement and the vision; below it, the story video beside the
 * story text.
 *
 * Built on, not replaced:
 * - Real photos in both collage slots (the live tall one is theme stock).
 * - Collage pieces arrive from their own sides; on hover the photos zoom
 *   slowly and the gold bar grows.
 * - The chips are real links that fill teal on hover, with a sliding arrow.
 * - Small "Our mission / Our vision" labels so the two statements read as
 *   such; the story video opens in the site's video modal instead of
 *   autoplaying inline.
 */
export function AboutIntro({ page }: { page: Pages["about"] }) {
  const { intro } = page;
  return (
    <section
      aria-labelledby="about-intro-title"
      className="overflow-x-clip bg-white py-20 md:py-28"
    >
      <Container className="grid items-start gap-14 lg:grid-cols-[1fr_1.08fr] lg:gap-16 xl:gap-20">
        {/* Collage */}
        <div className="group/collage relative mx-auto aspect-[550/535] w-full max-w-[34.5rem]">
          <Reveal
            direction="up"
            className="absolute inset-y-0 left-0 w-[72.7%] overflow-hidden"
          >
            <MediaImage
              media={page.collageImage}
              fill
              sizes="(min-width: 1024px) 25rem, 70vw"
              imgClassName="transition-transform duration-[1500ms] ease-out-expo group-hover/collage:scale-105"
            />
          </Reveal>
          {/* Gold bar */}
          <Reveal
            direction="down"
            delay={0.3}
            aria-hidden="true"
            className="absolute top-0 left-[76.4%] h-[52%] w-[2.6%]"
          >
            <span
              className="block h-[77%] w-full origin-top transition-[height] duration-700 ease-spring group-hover/collage:h-full"
              style={{ backgroundColor: GOLD }}
            />
          </Reveal>
          {/* Overlapping square photo */}
          <Reveal
            direction="left"
            delay={0.15}
            className="absolute right-0 bottom-0 w-[54.5%] overflow-hidden shadow-[0_24px_50px_-24px_rgb(12_42_47/0.55)]"
          >
            <MediaImage
              media={{ ...page.storyImage, aspect: "1/1" }}
              sizes="(min-width: 1024px) 19rem, 55vw"
              imgClassName="transition-transform duration-[1500ms] ease-out-expo group-hover/collage:scale-105"
            />
          </Reveal>
        </div>

        {/* Copy */}
        <div className="flex flex-col lg:pt-2">
          <Reveal>
            <Tagline>{intro.eyebrow}</Tagline>
          </Reveal>
          <Reveal delay={0.05}>
            <h2
              id="about-intro-title"
              className="mt-3 text-section font-extrabold tracking-tight text-pine"
            >
              {intro.heading}
            </h2>
          </Reveal>

          {intro.highlights.length > 0 && (
            <Reveal delay={0.1}>
              <ul className="mt-8 grid gap-4 sm:grid-cols-2 sm:gap-5">
                {intro.highlights.map((h) => (
                  <li key={h.label}>
                    <Link
                      href={h.href}
                      className="group/chip flex items-center gap-3 bg-mist px-6 py-5 font-display font-bold text-pine transition-colors duration-300 hover:bg-teal-strong hover:text-white"
                    >
                      <CheckCircle className="mt-0 text-teal-strong transition-colors duration-300 group-hover/chip:text-white" />
                      {h.label}
                      <ArrowRight
                        aria-hidden="true"
                        className="ml-auto size-4 -translate-x-2 opacity-0 transition-[translate,opacity] duration-300 group-hover/chip:translate-x-0 group-hover/chip:opacity-100"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </Reveal>
          )}

          <Reveal delay={0.15} className="mt-10">
            <p className="text-sm font-bold tracking-wide text-red-strong uppercase">
              Our mission
            </p>
            <p className="mt-2 font-display text-[clamp(1.375rem,1.1rem+0.9vw,1.875rem)] leading-snug font-extrabold tracking-tight text-pine">
              {page.mission}
            </p>
          </Reveal>
          <Reveal delay={0.2} className="mt-8">
            <p className="text-sm font-bold tracking-wide text-red-strong uppercase">
              Our vision
            </p>
            <p className="mt-2 max-w-xl text-[1.0625rem] leading-relaxed text-muted">
              {page.vision}
            </p>
          </Reveal>
        </div>
      </Container>

      {/* Story: video beside the text */}
      <Container className="mt-20 grid items-center gap-10 md:mt-24 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:gap-14">
        <Reveal direction="right">
          <VideoModal
            youtubeId={page.video.youtubeId}
            title={page.video.title}
            poster={page.video.poster}
            label="Watch our story"
            className="rounded-none"
          />
        </Reveal>
        <Reveal>
          <h3 className="sr-only">Our story</h3>
          <p className="text-[1.0625rem] leading-relaxed text-muted">
            {page.story}
          </p>
        </Reveal>
      </Container>
    </section>
  );
}
