import Image from "next/image";
import hands from "@/assets/brand/testimonial-hands.png";
import { ThemeIcon } from "@/components/icons/theme-icons";
import { MediaImage } from "@/components/media/media-image";
import type { MediaRef } from "@/content/schema";
import { cn, initials } from "@/lib/utils";

type TestimonialCardProps = {
  quote: string;
  name: string;
  descriptor?: string;
  photo?: MediaRef;
  className?: string;
};

/**
 * The original testimonial (Paroti "style 1"): a white card with a gold rule
 * down its left edge and faint line-drawn hands in the corner, the quote,
 * then a red-ringed portrait, the name and role, and the gold quote mark;
 * a speech-bubble point hangs under the card.
 *
 * Built on, not replaced: real <figure>/<blockquote>/<figcaption>, initials
 * in the ring when there is no (consented) photo, readable text colours, and
 * the quote mark turns red on hover as it did, with a little lift.
 */
export function TestimonialCard({
  quote,
  name,
  descriptor,
  photo,
  className,
}: TestimonialCardProps) {
  return (
    <figure
      className={cn(
        "group/quote relative mb-14 border-l-[3px] border-amber bg-white text-body shadow-[0_10px_20px_rgb(0_0_0/0.07)]",
        className,
      )}
    >
      <Image
        src={hands}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute right-0 bottom-0 w-44 select-none sm:w-60"
      />
      <div className="relative px-6 py-8 sm:px-10 sm:py-10 lg:px-12">
        <blockquote className="text-lg leading-[1.8] font-medium text-muted sm:text-xl sm:leading-[1.9]">
          <p>{quote}</p>
        </blockquote>
        <figcaption className="mt-6 flex items-center gap-5 pr-16">
          <div className="size-18 shrink-0 rounded-full border-2 border-red p-1.5 sm:size-22 sm:p-2">
            <div className="size-full overflow-hidden rounded-full">
              {photo ? (
                <MediaImage
                  media={{ ...photo, kind: "person", aspect: "1/1" }}
                  placeholderLabel={initials(name)}
                  sizes="88px"
                />
              ) : (
                <span
                  aria-hidden="true"
                  className="grid size-full place-items-center bg-teal-soft font-display text-lg font-extrabold text-teal-deep sm:text-xl"
                >
                  {initials(name)}
                </span>
              )}
            </div>
          </div>
          <div>
            <p className="text-lg leading-tight font-extrabold text-pine">
              {name}
            </p>
            {descriptor && (
              <p className="mt-1 leading-tight font-medium text-muted">
                {descriptor}
              </p>
            )}
          </div>
        </figcaption>
        <ThemeIcon
          name="quotes"
          className="absolute right-6 bottom-10 size-12 text-amber transition-[color,translate] duration-300 group-hover/quote:-translate-y-1 group-hover/quote:text-red sm:right-10 sm:size-14"
        />
      </div>
      {/* Speech-bubble point */}
      <span
        aria-hidden="true"
        className="absolute top-full left-12 h-9 w-20 bg-white [clip-path:polygon(0_0,100%_0,50%_100%)]"
      />
    </figure>
  );
}
