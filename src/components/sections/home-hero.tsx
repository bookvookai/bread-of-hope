import { HandHeart } from "lucide-react";
import { Container } from "@/components/layout/container";
import { MediaImage } from "@/components/media/media-image";
import { Parallax } from "@/components/motion/parallax";
import { Button } from "@/components/ui/button";
import type { ImpactStat, Pages } from "@/content/schema";
import { formatNumber } from "@/lib/utils";

type HomeHeroProps = {
  hero: Pages["home"]["hero"];
  /** Headline stat shown on the floating card (children served). */
  stat?: ImpactStat;
};

/**
 * Home hero: the LCP is the headline (never animated in). A three-photo
 * collage replaces the old Slider Revolution carousel: no autoplay, so no
 * pause control needed, and nothing shifts.
 */
export function HomeHero({ hero, stat }: HomeHeroProps) {
  const [main, second, third] = hero.images;
  return (
    <section
      data-tone="pine"
      className="relative isolate overflow-hidden bg-pine text-white"
    >
      <div
        aria-hidden="true"
        className="absolute -top-48 -left-40 -z-10 size-[34rem] rounded-full border-[3.5rem] border-teal/20"
      />
      <div
        aria-hidden="true"
        className="absolute -right-40 -bottom-56 -z-10 size-[44rem] rounded-full bg-teal/25 blur-3xl"
      />
      <Container className="grid gap-12 pt-14 pb-16 md:pt-20 md:pb-24 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:gap-16">
        <div className="flex flex-col gap-7">
          <p className="inline-flex items-center gap-3 font-display text-eyebrow font-bold text-amber uppercase">
            <span
              aria-hidden="true"
              className="h-0.5 w-8 rounded-pill bg-amber"
            />
            {hero.eyebrow}
          </p>
          <h1 className="text-display font-extrabold text-white">
            {hero.title}
          </h1>
          <div className="flex flex-col gap-2 text-lead text-white/85">
            {hero.lines.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>
          <div className="flex flex-wrap gap-3">
            <Button href={hero.primary.href} variant="donate" size="lg">
              {hero.primary.label}
            </Button>
            <Button
              href={hero.secondary.href}
              variant="outline-light"
              size="lg"
              arrow
            >
              {hero.secondary.label}
            </Button>
          </div>
        </div>

        <div className="relative">
          <div className="grid grid-cols-5 grid-rows-2 gap-3 sm:gap-4">
            {main && (
              <div className="col-span-3 row-span-2 overflow-hidden rounded-card">
                <MediaImage
                  media={{ ...main, aspect: "3/4" }}
                  preload
                  className="h-full"
                  sizes="(min-width: 1024px) 30vw, 60vw"
                />
              </div>
            )}
            {second && (
              <Parallax className="col-span-2 rounded-card" distance={18}>
                <MediaImage
                  media={{ ...second, aspect: "1/1" }}
                  sizes="(min-width: 1024px) 20vw, 40vw"
                />
              </Parallax>
            )}
            {third && (
              <div className="col-span-2 overflow-hidden rounded-card">
                <MediaImage
                  media={{ ...third, aspect: "1/1" }}
                  sizes="(min-width: 1024px) 20vw, 40vw"
                />
              </div>
            )}
          </div>
          {stat && (
            <div className="absolute -bottom-6 left-4 flex items-center gap-4 rounded-2xl bg-white p-4 pr-6 text-ink shadow-lift sm:left-8">
              <span className="grid size-12 place-items-center rounded-xl bg-red-strong text-white">
                <HandHeart aria-hidden="true" className="size-6" />
              </span>
              <span>
                <span className="block font-display text-2xl leading-none font-extrabold">
                  {stat.prefix}
                  {formatNumber(stat.value)}
                  {stat.suffix}
                </span>
                <span className="text-sm text-muted">{stat.label}</span>
              </span>
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}
