import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { ViewTransition } from "react";
import type { Programme } from "@/content/schema";
import { MediaImage } from "@/components/media/media-image";
import { cn } from "@/lib/utils";

type ProgrammeCardProps = {
  programme: Pick<
    Programme,
    "slug" | "title" | "summary" | "heroImage" | "impactLine" | "region"
  >;
  categoryLabels: string[];
  className?: string;
};

/**
 * Compact programme card in the same language as the campaign cards: square
 * corners, the category tag sitting on a teal rule along the photo's bottom
 * edge, a dark-teal title, two lines of summary, and the impact line with a
 * round arrow. The whole card is one link; it lifts, the photo zooms, the
 * title turns red and the arrow fills on hover.
 */
export function ProgrammeCard({
  programme,
  categoryLabels,
  className,
}: ProgrammeCardProps) {
  return (
    <article
      className={cn(
        "group relative flex h-full flex-col bg-white shadow-[0_0_20px_rgb(0_0_0/0.07)] transition-[translate,box-shadow] duration-300 ease-out-expo hover:-translate-y-1.5 hover:shadow-lift",
        className,
      )}
    >
      <div className="relative overflow-hidden border-b-[3px] border-teal">
        {/* Shared element: morphs into the programme page hero image. */}
        <ViewTransition
          name={`programme-${programme.slug}`}
          share="morph"
          default="none"
        >
          <MediaImage
            media={{ ...programme.heroImage, aspect: "3/2" }}
            sizes="(min-width: 1024px) 18rem, (min-width: 640px) 50vw, 100vw"
            imgClassName="transition-transform duration-700 ease-out-expo group-hover:scale-105"
          />
        </ViewTransition>
        {categoryLabels.length > 0 && (
          <p className="absolute bottom-0 left-0 bg-teal-strong px-4 py-2 text-[0.6875rem] leading-none font-bold tracking-[0.18em] text-white uppercase">
            {categoryLabels.join(" · ")}
          </p>
        )}
      </div>

      <div className="flex flex-1 flex-col px-5 pt-5 pb-5 lg:px-6">
        <h3 className="text-lg leading-snug font-extrabold text-pine transition-colors duration-200 group-hover:text-red-strong">
          <Link
            href={`/programs/${programme.slug}`}
            className="after:absolute after:inset-0 focus-visible:outline-none after:focus-visible:outline-2 after:focus-visible:outline-offset-4 after:focus-visible:outline-teal-strong"
          >
            {programme.title}
          </Link>
        </h3>
        <p className="mt-2 mb-5 line-clamp-2 text-[0.9375rem] leading-6 text-muted">
          {programme.summary}
        </p>
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-line pt-4">
          <div className="flex min-h-[3.6rem] min-w-0 flex-col justify-center text-sm leading-snug">
            <p className="font-bold text-pine">{programme.impactLine}</p>
            <p className="text-muted">{programme.region}</p>
          </div>
          <span
            aria-hidden="true"
            className="grid size-9 shrink-0 place-items-center rounded-full border-2 border-line text-pine transition-[background-color,border-color,color,rotate] duration-300 ease-out-expo group-hover:rotate-45 group-hover:border-red-strong group-hover:bg-red-strong group-hover:text-white"
          >
            <ArrowUpRight className="size-4" />
          </span>
        </div>
      </div>
    </article>
  );
}
