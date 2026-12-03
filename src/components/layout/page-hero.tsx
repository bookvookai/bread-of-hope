import type { MediaRef } from "@/content/schema";
import { MediaImage } from "@/components/media/media-image";
import { Breadcrumb, type Crumb } from "@/components/ui/breadcrumb";
import { cn } from "@/lib/utils";
import { Container } from "./container";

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
 * Inner-page banner. A modern take on the current teal image banner +
 * breadcrumb: deep-teal panel, big type, image with a soft gradient scrim.
 * The title is the page's LCP candidate, so it is never animated in.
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
        "relative isolate overflow-hidden bg-pine text-white",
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
          />
          <div className="absolute inset-0 bg-linear-to-r from-pine via-pine/85 to-pine/30" />
        </div>
      )}
      {/* Decorative brand arc */}
      <div
        aria-hidden="true"
        className="absolute -right-24 -bottom-40 -z-10 size-[28rem] rounded-full border-[3rem] border-teal/25 md:size-[36rem]"
      />
      <Container className="flex min-h-[18rem] flex-col justify-end gap-6 pt-14 pb-14 md:min-h-[24rem] md:pt-20 md:pb-20">
        {breadcrumb && <Breadcrumb items={breadcrumb} invert />}
        <div className="flex max-w-3xl flex-col gap-5">
          {eyebrow && (
            <p className="inline-flex items-center gap-3 font-display text-eyebrow font-bold text-amber uppercase">
              <span
                aria-hidden="true"
                className="h-0.5 w-8 rounded-pill bg-amber"
              />
              {eyebrow}
            </p>
          )}
          <h1 className="text-h1 font-extrabold text-white">{title}</h1>
          {intro && <div className="text-lead text-white/85">{intro}</div>}
          {actions && (
            <div className="mt-2 flex flex-wrap gap-3">{actions}</div>
          )}
        </div>
      </Container>
    </header>
  );
}
