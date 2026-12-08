import { ArrowRight, MapPin } from "lucide-react";
import Link from "next/link";
import { MediaImage } from "@/components/media/media-image";
import type { Event } from "@/content/schema";
import { cn, formatDate } from "@/lib/utils";

/**
 * The original events grid tile: the event photo with a red date badge and a
 * translucent teal bar across its foot holding the when and the title.
 *
 * Built on: the place and a "Past event" note, a hover where the photo zooms,
 * the bar deepens and an arrow slides in; the whole tile is one link.
 */
export function EventTile({
  event,
  past = false,
}: {
  event: Pick<Event, "slug" | "title" | "start" | "end" | "venue" | "image">;
  past?: boolean;
}) {
  const multiDay = event.end.slice(0, 10) !== event.start.slice(0, 10);
  const when = multiDay
    ? `${formatDate(event.start, { day: "numeric", month: "short" })} – ${formatDate(event.end, { day: "numeric", month: "short", year: "numeric" })}`
    : formatDate(event.start, {
        day: "numeric",
        month: "short",
        year: "numeric",
      });

  return (
    <article className="group relative overflow-hidden bg-pine">
      <MediaImage
        media={{ ...event.image, aspect: "1/1" }}
        sizes="(min-width: 1024px) 24rem, (min-width: 640px) 50vw, 100vw"
        imgClassName="transition-transform duration-700 ease-out-expo group-hover:scale-105"
      />
      <span
        className={cn(
          "absolute top-4 right-4 flex flex-col items-center px-3 py-2 text-center leading-none text-white shadow-card",
          past ? "bg-pine/85 backdrop-blur-sm" : "bg-red-strong",
        )}
      >
        <span className="font-display text-2xl font-extrabold">
          {formatDate(event.start, { day: "numeric" })}
        </span>
        <span className="mt-1 text-[0.6875rem] font-bold tracking-widest uppercase">
          {formatDate(event.start, { month: "short" })}
        </span>
      </span>
      <div className="absolute inset-x-0 bottom-0 bg-teal-deep/85 p-5 text-white backdrop-blur-[2px] transition-colors duration-300 group-hover:bg-teal-deep">
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-white/85">
          <time dateTime={event.start}>{when}</time>
          {(event.venue.city || event.venue.country) && (
            <span className="flex items-center gap-1">
              <MapPin aria-hidden="true" className="size-3.5 text-amber" />
              {event.venue.city || event.venue.country}
            </span>
          )}
          {past && (
            <span className="text-xs font-semibold tracking-wider text-amber uppercase">
              Past event
            </span>
          )}
        </p>
        <h3 className="mt-2 flex items-center justify-between gap-3 font-display text-xl leading-snug font-extrabold text-white">
          <Link
            href={`/events/${event.slug}`}
            className="after:absolute after:inset-0 focus-visible:outline-none after:focus-visible:outline-2 after:focus-visible:-outline-offset-4 after:focus-visible:outline-amber"
          >
            {event.title}
          </Link>
          <ArrowRight
            aria-hidden="true"
            className="size-5 shrink-0 -translate-x-2 opacity-0 transition-[opacity,translate] duration-300 group-hover:translate-x-0 group-hover:opacity-100"
          />
        </h3>
      </div>
    </article>
  );
}
