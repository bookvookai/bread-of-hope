import { MediaImage } from "@/components/media/media-image";
import { Reveal } from "@/components/motion/reveal";
import type { MediaRef } from "@/content/schema";
import { cn } from "@/lib/utils";

const GOLD = "#fdbe44";

/**
 * The original's two-photo collage (Paroti "about" skin), used on About and
 * Give: a tall photo, a gold bar beside it, and a square photo overlapping
 * the bottom right.
 *
 * Built on: the pieces arrive from their own sides; on hover both photos
 * zoom slowly and the gold bar grows.
 */
export function PhotoCollage({
  tall,
  square,
  className,
}: {
  tall: MediaRef;
  square: MediaRef;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "group/collage relative mx-auto aspect-[550/535] w-full max-w-[34.5rem]",
        className,
      )}
    >
      <Reveal
        direction="up"
        className="absolute inset-y-0 left-0 w-[72.7%] overflow-hidden"
      >
        <MediaImage
          media={tall}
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
          media={{ ...square, aspect: "1/1" }}
          sizes="(min-width: 1024px) 19rem, 55vw"
          imgClassName="transition-transform duration-[1500ms] ease-out-expo group-hover/collage:scale-105"
        />
      </Reveal>
    </div>
  );
}
