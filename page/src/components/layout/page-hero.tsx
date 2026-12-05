import type { MediaRef } from "@/content/schema";
import { MediaImage } from "@/components/media/media-image";
import { Breadcrumb, type Crumb } from "@/components/ui/breadcrumb";
import { cn } from "@/lib/utils";
import { Container } from "./container";
import { Tagline } from "./tagline";

type PageHeroProps = {
  title: string;
  eyebrow?: string;
  intro?: React.ReactNode;
  breadcrumb?: Crumb[];
  image?: MediaRef;
  /** Buttons etc. under the intro. */
  actions?: React.ReactNode;
  className?: string;
};

/**
 * Inner-page banner, after the original theme's: a photo washed in the brand
 * teal, a big white title and a one-line subtitle ("About us / Feeding the
 * Body, Soul, and Spirit.").
 *
 * Built on: a real photo (the live site shows the theme's stock image), a slow
 * settle-in zoom, a breadcrumb, and a soft shade on the left so the title
 * always reads. The title is the page's LCP candidate, so it is never
 * animated in.
 */
export function PageHero({
  title,
  eyebrow,
  intro,
  breadcrumb,
  image,
  actions,
  className,
}: PageHeroProps) {
  return (
    <header
      data-tone="pine"
      className={cn(
        "relative isolate overflow-hidden bg-teal-deep text-white",
        className,
      )}
    >
      {image && (
        <div aria-hidden="true" className="absolute inset-0 -z-10">
          <MediaImage
            media={{ ...image, alt: "" }}
            fill
            preload
            sizes="100vw"
            imgClassName="grayscale motion-safe:animate-[banner-settle_9s_cubic-bezier(0.16,1,0.3,1)_both]"
          />
          {/* Teal wash (the original's duotone look) */}
          <div className="absolute inset-0 bg-teal-deep/85 mix-blend-multiply" />
          <div className="absolute inset-0 bg-linear-to-r from-pine/70 via-pine/25 to-transparent" />
        </div>
      )}
      <Container className="flex min-h-[15rem] flex-col justify-center gap-4 py-14 md:min-h-[20.5rem] md:py-16">
        {breadcrumb && (
          <Breadcrumb items={breadcrumb} invert className="mb-1" />
        )}
        {eyebrow && <Tagline invert>{eyebrow}</Tagline>}
        <h1 className="max-w-4xl text-[clamp(2.25rem,1.6rem+2.2vw,3.5rem)] leading-[1.08] font-extrabold tracking-tight text-white">
          {title}
        </h1>
        {intro && (
          <div className="max-w-2xl text-lg font-medium text-white/90 md:text-xl">
            {intro}
          </div>
        )}
        {actions && <div className="mt-3 flex flex-wrap gap-3">{actions}</div>}
      </Container>
    </header>
  );
}
