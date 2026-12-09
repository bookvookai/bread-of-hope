"use client";

import { Expand } from "lucide-react";
import dynamic from "next/dynamic";
import { useState } from "react";
import type { LightboxSlide } from "@/components/media/lightbox";
import { MediaImage } from "@/components/media/media-image";
import type { Campaign } from "@/content/schema";

const PhotoLightbox = dynamic(() => import("@/components/media/lightbox"), {
  ssr: false,
});

/**
 * Campaign photos: an even row of thumbnails that open the full-screen viewer.
 * Replaces the original's gallery, whose photos overlapped and broke.
 */
export function CampaignGallery({
  photos,
  sources,
}: {
  photos: Campaign["gallery"];
  /** slot → real file info, resolved on the server. */
  sources: Record<string, { src: string; width: number; height: number }>;
}) {
  const [index, setIndex] = useState(-1);
  if (photos.length === 0) return null;

  const slides: LightboxSlide[] = photos.map((m) => {
    const source = sources[m.slot];
    return {
      src: source?.src ?? "",
      width: source?.width,
      height: source?.height,
      alt: m.alt,
      description: m.alt,
      media: source ? undefined : { ...m, aspect: "3/2" },
    };
  });

  return (
    <>
      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        {photos.map((m, i) => (
          <li key={m.slot}>
            <button
              type="button"
              onClick={() => setIndex(i)}
              className="group relative block w-full overflow-hidden focus-visible:outline-offset-4"
            >
              <MediaImage
                media={{ ...m, aspect: "4/3" }}
                sizes="(min-width: 1024px) 16rem, 50vw"
                imgClassName="transition-transform duration-700 ease-out-expo group-hover:scale-105"
              />
              <span className="absolute inset-0 grid place-items-center bg-pine/0 transition-colors duration-300 group-hover:bg-pine/40">
                <Expand
                  aria-hidden="true"
                  className="size-6 scale-75 text-white opacity-0 transition-[opacity,scale] duration-300 group-hover:scale-100 group-hover:opacity-100"
                />
              </span>
              <span className="sr-only">Open photo: {m.alt}</span>
            </button>
          </li>
        ))}
      </ul>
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
