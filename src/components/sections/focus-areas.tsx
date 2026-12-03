import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { MediaImage } from "@/components/media/media-image";
import { Stagger, StaggerItem } from "@/components/motion/stagger";
import { Icon } from "@/components/ui/icon";
import type { FocusArea } from "@/content/schema";
import { cn } from "@/lib/utils";

/** "What we do": 5 focus areas as a bento grid (first tile large). */
export function FocusAreas({ areas }: { areas: FocusArea[] }) {
  return (
    <Stagger
      as="ul"
      className="grid auto-rows-[15rem] gap-4 sm:grid-cols-2 lg:auto-rows-[17rem] lg:grid-cols-4"
    >
      {areas.map((area, i) => {
        const content = (
          <>
            <MediaImage
              media={area.image}
              fill
              sizes="(min-width: 1024px) 40vw, (min-width: 640px) 50vw, 100vw"
              imgClassName="transition-transform duration-700 ease-out-expo group-hover:scale-105"
            />
            <span className="absolute inset-0 bg-linear-to-t from-ink/90 via-ink/35 to-ink/5" />
            <span className="absolute top-5 left-5 grid size-12 place-items-center rounded-2xl bg-white/15 text-amber backdrop-blur-md">
              <Icon name={area.icon} className="size-6" />
            </span>
            {area.href && (
              <ArrowUpRight
                aria-hidden="true"
                className="absolute top-5 right-5 size-6 text-white transition-transform duration-300 group-hover:rotate-45"
              />
            )}
            <span className="absolute inset-x-0 bottom-0 flex flex-col gap-1.5 p-6 text-white">
              <span className="font-display text-2xl font-extrabold">
                {area.title}
              </span>
              <span className="text-sm text-white/90">{area.blurb}</span>
            </span>
          </>
        );
        return (
          <StaggerItem
            as="li"
            key={area.slug}
            className={cn(
              "group relative overflow-hidden rounded-card",
              i === 0 && "sm:col-span-2 lg:row-span-2",
            )}
          >
            {area.href ? (
              <Link
                href={area.href}
                className="absolute inset-0 focus-visible:outline-offset-4"
              >
                {content}
              </Link>
            ) : (
              content
            )}
          </StaggerItem>
        );
      })}
    </Stagger>
  );
}
