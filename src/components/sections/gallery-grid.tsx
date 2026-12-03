"use client";

import { Expand, MapPin } from "lucide-react";
import dynamic from "next/dynamic";
import { useState } from "react";
import { MediaImage } from "@/components/media/media-image";
import type { LightboxSlide } from "@/components/media/lightbox";
import { StaggerItem, Stagger } from "@/components/motion/stagger";
import type { GalleryAlbum } from "@/content/schema";
import { cn } from "@/lib/utils";

const PhotoLightbox = dynamic(() => import("@/components/media/lightbox"), {
  ssr: false,
});

type GalleryGridProps = {
  albums: GalleryAlbum[];
  /** slot → real file info, resolved on the server. */
  sources: Record<string, { src: string; width: number; height: number }>;
};

/** Bento-style album grid; opens a full-screen lightbox at the chosen photo. */
export function GalleryGrid({ albums, sources }: GalleryGridProps) {
  const [index, setIndex] = useState(-1);

  const slides: LightboxSlide[] = albums.map((a) => {
    const source = sources[a.coverImage.slot];
    return {
      src: source?.src ?? "",
      width: source?.width,
      height: source?.height,
      alt: a.coverImage.alt,
      title: a.title,
      description: [a.location, a.date].filter(Boolean).join(" · "),
      media: source ? undefined : { ...a.coverImage, aspect: "3/2" },
    };
  });

  // Repeating bento rhythm: a large tile, then smaller ones.
  const span = (i: number) =>
    cn(
      i % 6 === 0 && "sm:col-span-2 sm:row-span-2",
      i % 6 === 3 && "lg:col-span-2",
    );

  return (
    <>
      <Stagger
        as="ul"
        className="grid auto-rows-[16rem] grid-cols-1 gap-4 sm:grid-cols-2 lg:auto-rows-[18rem] lg:grid-cols-4"
      >
        {albums.map((album, i) => (
          <StaggerItem as="li" key={album.slug} className={span(i)}>
            <button
              type="button"
              onClick={() => setIndex(i)}
              className="group relative block h-full w-full overflow-hidden rounded-card text-left focus-visible:outline-offset-4"
            >
              <MediaImage
                media={album.coverImage}
                fill
                sizes="(min-width: 1024px) 50vw, (min-width: 640px) 50vw, 100vw"
                imgClassName="transition-transform duration-700 ease-out-expo group-hover:scale-105"
              />
              <span className="absolute inset-0 bg-linear-to-t from-ink/85 via-ink/20 to-transparent" />
              <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 text-white">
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
                  className="grid size-10 shrink-0 place-items-center rounded-pill bg-white/15 backdrop-blur-md transition-colors group-hover:bg-amber group-hover:text-ink"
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
