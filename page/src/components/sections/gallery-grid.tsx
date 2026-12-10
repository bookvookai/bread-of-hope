"use client";

import { Expand, MapPin } from "lucide-react";
import dynamic from "next/dynamic";
import { useState } from "react";
import { MediaImage } from "@/components/media/media-image";
import type { LightboxSlide } from "@/components/media/lightbox";
import { StaggerItem, Stagger } from "@/components/motion/stagger";
import type { MediaRefResolved } from "@/content/schema";

/** One photo on the Gallery page, captioned with its album. */
export type GalleryPhoto = {
  key: string;
  media: MediaRefResolved;
  title: string;
  location: string;
  date?: string;
};

const PhotoLightbox = dynamic(() => import("@/components/media/lightbox"), {
  ssr: false,
});

/** A Sanity image URL sized for the full-screen viewer. */
function fullSize(src: string) {
  const url = new URL(src);
  url.searchParams.set("w", "2000");
  url.searchParams.set("fit", "max");
  url.searchParams.set("auto", "format");
  return url.toString();
}

type GalleryGridProps = { photos: GalleryPhoto[] };

/**
 * The original gallery: an even grid of square photos. Built on: each photo
 * names its album and place, lifts its caption on hover, and opens a
 * full-screen viewer (keyboard, swipe, captions).
 */
export function GalleryGrid({ photos }: GalleryGridProps) {
  const [index, setIndex] = useState(-1);

  const slides: LightboxSlide[] = photos.map((p) => {
    const source = p.media.image
      ? { ...p.media.image, src: fullSize(p.media.image.src) }
      : undefined;
    return {
      src: source?.src ?? "",
      width: source?.width,
      height: source?.height,
      alt: p.media.alt,
      title: p.title,
      description: [p.location, p.date].filter(Boolean).join(" · "),
      media: source ? undefined : { ...p.media, aspect: "3/2" },
    };
  });

  return (
    <>
      <Stagger as="ul" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {photos.map((album, i) => (
          <StaggerItem as="li" key={album.key}>
            <button
              type="button"
              onClick={() => setIndex(i)}
              className="group relative block w-full overflow-hidden text-left focus-visible:outline-offset-4"
            >
              <MediaImage
                media={{ ...album.media, aspect: "1/1" }}
                sizes="(min-width: 1024px) 24rem, (min-width: 640px) 50vw, 100vw"
                imgClassName="transition-transform duration-700 ease-out-expo group-hover:scale-105"
              />
              <span className="absolute inset-0 bg-linear-to-t from-pine/90 via-pine/10 to-transparent opacity-80 transition-opacity duration-500 group-hover:opacity-100" />
              <span className="absolute inset-x-0 bottom-0 flex translate-y-2 items-end justify-between gap-4 p-5 text-white transition-transform duration-500 ease-out-expo group-hover:translate-y-0">
                <span className="flex flex-col gap-1">
                  <span className="font-display text-lg font-extrabold">
                    {album.title}
                  </span>
                  {album.location && (
                    <span className="flex items-center gap-1.5 text-sm text-white/85">
                      <MapPin
                        aria-hidden="true"
                        className="size-4 text-amber"
                      />
                      {album.location}
                    </span>
                  )}
                </span>
                <span
                  aria-hidden="true"
                  className="grid size-10 shrink-0 place-items-center rounded-pill bg-ink/45 transition-colors group-hover:bg-amber group-hover:text-ink"
                >
                  <Expand className="size-4" />
                </span>
              </span>
              <span className="sr-only">: open photo</span>
            </button>
          </StaggerItem>
        ))}
      </Stagger>
      {index >= 0 && (
        <PhotoLightbox
          slides={slides}
          index={index}
          open={index >= 0}
          onClose={() => setIndex(-1)}
        />
      )}
    </>
  );
}
