"use client";

import { Play } from "lucide-react";
import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { MediaImage } from "@/components/media/media-image";
import type { MediaRef } from "@/content/schema";
import { cn } from "@/lib/utils";

// Dialog code is fetched on first click, not with the page.
const VideoDialog = dynamic(() => import("./video-dialog"), { ssr: false });

type VideoModalProps = {
  youtubeId: string;
  title: string;
  poster: MediaRef;
  /** Label next to the play button, e.g. "Watch the story". */
  label?: string;
  className?: string;
};

/** Open state + lazy mount: the dialog mounts on first open, then stays for exit animations. */
function useLazyDialog() {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const show = () => {
    setMounted(true);
    setOpen(true);
  };
  return { open, setOpen, mounted, show };
}

/**
 * Poster with a play button that opens the YouTube video in a modal.
 * youtube-nocookie; nothing from YouTube (or the dialog code) loads until clicked.
 */
export function VideoModal({
  youtubeId,
  title,
  poster,
  label = "Watch video",
  className,
}: VideoModalProps) {
  const dialog = useLazyDialog();
  const trigger = useRef<HTMLButtonElement>(null);
  return (
    <>
      <button
        ref={trigger}
        type="button"
        aria-haspopup="dialog"
        onClick={dialog.show}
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
          <span className="relative grid size-14 place-items-center rounded-pill bg-red-strong shadow-glow-red ring-8 ring-white/25 transition-transform duration-300 ease-spring group-hover/video:scale-110">
            <Play
              aria-hidden="true"
              className="relative size-5 translate-x-0.5 fill-current"
            />
          </span>
          <span className="font-display font-bold">{label}</span>
          <span className="sr-only">: {title}</span>
        </span>
      </button>
      {dialog.mounted && (
        <VideoDialog
          youtubeId={youtubeId}
          title={title}
          open={dialog.open}
          onOpenChange={dialog.setOpen}
          returnFocus={trigger}
        />
      )}
    </>
  );
}

/** Round play button + label (the original hero's "Watch Video"), opening the same modal. */
export function VideoButton({
  youtubeId,
  title,
  label = "Watch video",
  className,
}: Omit<VideoModalProps, "poster">) {
  const dialog = useLazyDialog();
  const trigger = useRef<HTMLButtonElement>(null);
  return (
    <>
      <button
        ref={trigger}
        type="button"
        aria-haspopup="dialog"
        onClick={dialog.show}
        className={cn(
          "group/video inline-flex items-center gap-3 text-white",
          className,
        )}
      >
        <span className="relative grid size-14 place-items-center rounded-pill bg-white text-red-strong ring-8 ring-white/25 transition-transform duration-300 ease-spring group-hover/video:scale-110">
          <Play
            aria-hidden="true"
            className="relative size-5 translate-x-0.5 fill-current"
          />
        </span>
        <span className="font-display text-lg font-bold italic">{label}</span>
        <span className="sr-only">: {title}</span>
      </button>
      {dialog.mounted && (
        <VideoDialog
          youtubeId={youtubeId}
          title={title}
          open={dialog.open}
          onOpenChange={dialog.setOpen}
          returnFocus={trigger}
        />
      )}
    </>
  );
}
