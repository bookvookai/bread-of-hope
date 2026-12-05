"use client";

import { MapPin } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

type MapEmbedProps = {
  query: string;
  title: string;
  consentNote: string;
  className?: string;
};

/**
 * Click-to-load Google Map. Uses the keyless embed URL (no API key in the
 * page), loads nothing from Google until the visitor asks, and links to
 * Google Maps directly as an alternative.
 */
export function MapEmbed({
  query,
  title,
  consentNote,
  className,
}: MapEmbedProps) {
  const [loaded, setLoaded] = useState(false);
  const q = encodeURIComponent(query);

  return (
    <div
      className={cn(
        "relative aspect-4/3 overflow-hidden rounded-card bg-pine sm:aspect-16/9",
        className,
      )}
    >
      {loaded ? (
        <iframe
          src={`https://maps.google.com/maps?q=${q}&z=15&output=embed`}
          title={title}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="absolute inset-0 h-full w-full border-0"
        />
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-5 p-6 text-center text-white">
          <div
            aria-hidden="true"
            className="absolute inset-0 [background-image:linear-gradient(white_1px,transparent_1px),linear-gradient(90deg,white_1px,transparent_1px)] [background-size:48px_48px] opacity-20"
          />
          <span className="relative grid size-16 place-items-center rounded-pill bg-red-strong shadow-glow-red">
            <MapPin aria-hidden="true" className="size-7" />
          </span>
          <p className="relative max-w-sm font-display text-lg font-bold">
            {query}
          </p>
          <div className="relative flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => setLoaded(true)}
              className="h-11 rounded-pill bg-white px-5 font-display text-sm font-bold text-ink transition-colors hover:bg-amber"
            >
              Show map
            </button>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${q}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center rounded-pill border-2 border-white/60 px-5 font-display text-sm font-bold transition-colors hover:border-white hover:bg-white hover:text-ink"
            >
              Open in Google Maps
            </a>
          </div>
          <p className="relative max-w-xs text-xs text-white/75">
            {consentNote}
          </p>
        </div>
      )}
    </div>
  );
}
