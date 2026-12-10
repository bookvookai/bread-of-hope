import { ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";

type MapEmbedProps = {
  query: string;
  title: string;
  className?: string;
};

/**
 * Google Map, shown straight away. Uses the keyless embed URL (no API key in
 * the page) and lazy-loads, so it costs nothing until it scrolls into view.
 */
export function MapEmbed({ query, title, className }: MapEmbedProps) {
  const q = encodeURIComponent(query);

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <div className="relative aspect-4/3 overflow-hidden rounded-card bg-mist sm:aspect-16/9">
        <iframe
          src={`https://maps.google.com/maps?q=${q}&z=15&output=embed`}
          title={title}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="absolute inset-0 h-full w-full border-0"
        />
      </div>
      <a
        href={`https://www.google.com/maps/search/?api=1&query=${q}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 self-start text-sm font-semibold text-teal-strong underline-offset-4 hover:underline"
      >
        Open in Google Maps
        <ExternalLink aria-hidden="true" className="size-3.5" />
      </a>
    </div>
  );
}
