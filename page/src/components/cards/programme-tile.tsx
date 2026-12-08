import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { ViewTransition } from "react";
import { MediaImage } from "@/components/media/media-image";
import type { Programme } from "@/content/schema";

type ProgrammeTileProps = {
  programme: Pick<
    Programme,
    "slug" | "title" | "summary" | "heroImage" | "impactLine"
  >;
  categoryLabels: string[];
};

/**
 * The original "Explore Our Programs" card: photo on top, a white panel with
 * the categories in small caps, the title and a round arrow button.
 *
 * Built on: a two-line summary so visitors know what each programme is, the
 * impact line as a tag on the photo, and a fuller hover (the card lifts, its
 * border turns teal, the photo zooms and the arrow fills red and nudges on).
 * The whole card is one link.
 */
export function ProgrammeTile({
  programme,
  categoryLabels,
}: ProgrammeTileProps) {
  return (
    <article className="group relative flex h-full flex-col border border-line bg-white transition-[translate,box-shadow,border-color] duration-300 ease-out-expo hover:-translate-y-1.5 hover:border-teal hover:shadow-lift">
      <div className="relative overflow-hidden">
        <ViewTransition
          name={`programme-${programme.slug}`}
          share="morph"
          default="none"
        >
          <MediaImage
            media={{ ...programme.heroImage, aspect: "3/2" }}
            sizes="(min-width: 1024px) 24rem, (min-width: 640px) 50vw, 100vw"
            imgClassName="transition-transform duration-700 ease-out-expo group-hover:scale-105"
          />
        </ViewTransition>
        {programme.impactLine && (
          <p className="absolute bottom-3 left-3 max-w-[calc(100%-1.5rem)] truncate bg-pine/85 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm">
            {programme.impactLine}
          </p>
        )}
      </div>

      <div className="flex flex-1 flex-col p-6 lg:px-7">
        {categoryLabels.length > 0 && (
          <p className="text-xs font-medium tracking-[0.12em] text-muted uppercase">
            {categoryLabels.join(", ")}
          </p>
        )}
        <div className="mt-1.5 flex items-start justify-between gap-4">
          <h3 className="font-display text-xl leading-snug font-bold text-pine transition-colors duration-200 group-hover:text-red-strong">
            <Link
              href={`/programs/${programme.slug}`}
              className="after:absolute after:inset-0 focus-visible:outline-none after:focus-visible:outline-2 after:focus-visible:outline-offset-4 after:focus-visible:outline-teal-strong"
            >
              {programme.title}
            </Link>
          </h3>
          <span
            aria-hidden="true"
            className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-full bg-mist text-pine transition-colors duration-300 group-hover:bg-red-strong group-hover:text-white"
          >
            <ArrowRight className="size-5 transition-transform duration-300 ease-out-expo group-hover:translate-x-0.5" />
          </span>
        </div>
        <p className="mt-3 line-clamp-2 text-[0.9375rem] leading-6 text-muted">
          {programme.summary}
        </p>
      </div>
    </article>
  );
}
