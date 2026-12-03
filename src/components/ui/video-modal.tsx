"use client";

import { Play } from "lucide-react";
import type { MediaRef } from "@/content/schema";
import { MediaImage } from "@/components/media/media-image";
import { cn } from "@/lib/utils";
import { Dialog } from "./dialog";

type VideoModalProps = {
  youtubeId: string;
  title: string;
  poster: MediaRef;
  /** Label next to the play button, e.g. "Watch the story". */
  label?: string;
  className?: string;
};

/**
 * Poster with a play button that opens the YouTube video in a modal.
 * Uses youtube-nocookie and only mounts the iframe when opened, so there is
 * no third-party cost until the visitor asks for the video.
 */
export function VideoModal({
  youtubeId,
  title,
  poster,
  label = "Watch video",
  className,
}: VideoModalProps) {
  return (
    <Dialog
      size="video"
      tone="dark"
      title={title}
      hideTitle
      trigger={
        <button
          type="button"
          className={cn(
            "group/video relative block w-full overflow-hidden rounded-card text-left focus-visible:outline-offset-4",
            className,
          )}
        >
          <MediaImage
            media={{ ...poster, kind: "video-poster" }}
            sizes="(min-width: 1024px) 50vw, 100vw"
            imgClassName="transition-transform duration-700 ease-out-expo group-hover/video:scale-105"
          />
          <span className="absolute inset-0 bg-linear-to-t from-ink/60 via-ink/10 to-transparent" />
          <span className="absolute bottom-5 left-5 flex items-center gap-3 text-white">
            <span className="relative grid size-14 place-items-center rounded-pill bg-red-strong shadow-glow-red transition-transform duration-300 ease-spring group-hover/video:scale-110">
              <span
                aria-hidden="true"
                className="absolute inset-0 animate-ping rounded-pill bg-red/40 motion-reduce:hidden"
              />
              <Play
                aria-hidden="true"
                className="relative size-5 translate-x-0.5 fill-current"
              />
            </span>
            <span className="font-display font-bold">{label}</span>
            <span className="sr-only">: {title}</span>
          </span>
        </button>
      }
    >
      <div className="aspect-video w-full overflow-hidden rounded-2xl bg-ink">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0&modestbranding=1`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="h-full w-full"
        />
      </div>
    </Dialog>
  );
}

/** Round play button + label (the original hero's "Watch Video"), opening the same modal. */
export function VideoButton({
  youtubeId,
  title,
  label = "Watch video",
  className,
}: Omit<VideoModalProps, "poster">) {
  return (
    <Dialog
      size="video"
      tone="dark"
      title={title}
      hideTitle
      trigger={
        <button
          type="button"
          className={cn(
            "group/video inline-flex items-center gap-3 text-white",
            className,
          )}
        >
          <span className="relative grid size-14 place-items-center rounded-pill bg-white text-red-strong transition-transform duration-300 ease-spring group-hover/video:scale-110">
            <span
              aria-hidden="true"
              className="absolute inset-0 animate-ping rounded-pill bg-white/40 motion-reduce:hidden"
            />
            <Play
              aria-hidden="true"
              className="relative size-5 translate-x-0.5 fill-current"
            />
          </span>
          <span className="font-display text-lg font-bold italic">{label}</span>
          <span className="sr-only">: {title}</span>
        </button>
      }
    >
      <div className="aspect-video w-full overflow-hidden rounded-2xl bg-ink">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0&modestbranding=1`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="h-full w-full"
        />
      </div>
    </Dialog>
  );
}
