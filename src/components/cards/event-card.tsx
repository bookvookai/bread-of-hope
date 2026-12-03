import { MapPin } from "lucide-react";
import Link from "next/link";
import type { Event } from "@/content/schema";
import { Badge } from "@/components/ui/badge";
import { cn, formatDate } from "@/lib/utils";

type EventCardProps = {
  event: Pick<
    Event,
    "slug" | "title" | "start" | "end" | "venue" | "category" | "summary"
  >;
  past?: boolean;
  className?: string;
};

export function EventCard({ event, past = false, className }: EventCardProps) {
  const day = formatDate(event.start, { day: "numeric" });
  const month = formatDate(event.start, { month: "short" });
  const year = formatDate(event.start, { year: "numeric" });
  const multiDay = event.end.slice(0, 10) !== event.start.slice(0, 10);

  return (
    <article
      className={cn(
        "group relative flex gap-5 rounded-card border border-line bg-white p-5 transition-[border-color,box-shadow] duration-300 hover:border-transparent hover:shadow-lift sm:p-6",
        past && "bg-mist/50",
        className,
      )}
    >
      <div
        className={cn(
          "flex w-18 shrink-0 flex-col items-center justify-center rounded-2xl py-3 text-center",
          past ? "bg-mist-strong text-ink" : "bg-red-strong text-white",
        )}
      >
        <span className="font-display text-3xl leading-none font-extrabold">
          {day}
        </span>
        <span className="mt-1 text-xs font-bold tracking-wider uppercase">
          {month}
        </span>
        <span className="text-xs">{year}</span>
      </div>
      <div className="flex min-w-0 flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={past ? "neutral" : "teal"}>{event.category}</Badge>
          {past && <Badge tone="neutral">Past event</Badge>}
        </div>
        <h3 className="font-display text-lg font-extrabold">
          <Link
            href={`/events/${event.slug}`}
            className="after:absolute after:inset-0"
          >
            {event.title}
          </Link>
        </h3>
        <p className="flex items-center gap-1.5 text-sm text-muted">
          <MapPin aria-hidden="true" className="size-4 shrink-0 text-red" />
          {[event.venue.city, event.venue.country].filter(Boolean).join(", ")}
          {multiDay && (
            <span>
              · until{" "}
              {formatDate(event.end, { day: "numeric", month: "short" })}
            </span>
          )}
        </p>
        <p className="line-clamp-2 text-sm text-muted">{event.summary}</p>
      </div>
    </article>
  );
}
