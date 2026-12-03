import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { ViewTransition } from "react";
import type { Programme } from "@/content/schema";
import { MediaImage } from "@/components/media/media-image";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type ProgrammeCardProps = {
  programme: Pick<
    Programme,
    "slug" | "title" | "summary" | "heroImage" | "impactLine" | "region"
  >;
  categoryLabels: string[];
  className?: string;
};

export function ProgrammeCard({
  programme,
  categoryLabels,
  className,
}: ProgrammeCardProps) {
  return (
    <article
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-card bg-white shadow-card transition-shadow duration-300 hover:shadow-lift",
        className,
      )}
    >
      <div className="relative overflow-hidden">
        {/* Shared element: morphs into the programme page hero image. */}
        <ViewTransition
          name={`programme-${programme.slug}`}
          share="morph"
          default="none"
        >
          <MediaImage
            media={{ ...programme.heroImage, aspect: "4/3" }}
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            imgClassName="transition-transform duration-700 ease-out-expo group-hover:scale-105"
          />
        </ViewTransition>
        <div className="absolute top-4 left-4 flex flex-wrap gap-2">
          {categoryLabels.map((label) => (
            <Badge key={label} tone="glass">
              {label}
            </Badge>
          ))}
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-6">
        <h3 className="font-display text-xl font-extrabold">
          <Link
            href={`/programs/${programme.slug}`}
            className="after:absolute after:inset-0"
          >
            {programme.title}
          </Link>
        </h3>
        <p className="line-clamp-3 text-muted">{programme.summary}</p>
        <div className="mt-auto flex items-end justify-between gap-4 border-t border-line pt-4">
          <div className="text-sm">
            <p className="font-semibold text-ink">{programme.impactLine}</p>
            <p className="text-muted">{programme.region}</p>
          </div>
          <span
            aria-hidden="true"
            className="grid size-10 shrink-0 place-items-center rounded-pill bg-mist text-ink transition-[background-color,color,rotate] duration-300 ease-out-expo group-hover:rotate-45 group-hover:bg-red-strong group-hover:text-white"
          >
            <ArrowUpRight className="size-5" />
          </span>
        </div>
      </div>
    </article>
  );
}
