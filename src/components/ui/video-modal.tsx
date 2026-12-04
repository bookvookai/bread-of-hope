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
  /** Accessible name, read with the title (the visible label is "Watch Video"). */
  label?: string;
  className?: string;
};

const watchUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`;

/**
 * Open state + lazy mount: the dialog mounts on first open, then stays for
 * exit animations. The trigger is a real link to the video on YouTube, so it
 * still works before hydration or without JS; a plain click opens the modal
 * instead, while Ctrl/Cmd/Shift/middle-click keep the browser's link behaviour.
 */
function useLazyDialog() {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const show = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
      return;
    e.preventDefault();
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
  const trigger = useRef<HTMLAnchorElement>(null);
  return (
    <>
      <a
        ref={trigger}
        href={watchUrl(youtubeId)}
        aria-haspopup="dialog"
        onClick={dialog.show}
        className={cn(
          "group/video relative block w-full cursor-pointer overflow-hidden rounded-card text-left focus-visible:outline-offset-4",
          className,
        )}
      >
        <MediaImage
          media={{ ...poster, kind: "video-poster" }}
          sizes="(min-width: 1024px) 50vw, 100vw"
          imgClassName="transition-transform duration-700 ease-out-expo group-hover/video:scale-105"
        />
        <span className="absolute inset-0 bg-ink/25 transition-colors duration-500 group-hover/video:bg-ink/35" />
        {/* The original's "Watch Video": white circle, script label */}
        <span className="absolute inset-0 grid place-items-center">
          <span className="flex flex-col items-center gap-5 text-white">
            <span className="relative grid size-18 place-items-center rounded-pill bg-white text-[#2c2c2c] shadow-[0_0_30px_rgb(12_0_4/0.36)] transition-[background-color,color,scale] duration-300 ease-spring group-hover/video:scale-110 group-hover/video:bg-red-strong group-hover/video:text-white md:size-22">
              <span
                aria-hidden="true"
                className="absolute inset-0 animate-[video-ripple_2.4s_ease-out_infinite] rounded-pill border-2 border-white motion-reduce:hidden"
              />
              <Play
                aria-hidden="true"
                className="size-6 translate-x-0.5 fill-current md:size-7"
              />
            </span>
            <span
              aria-hidden="true"
              className="font-script text-xl leading-none drop-shadow-[0_2px_8px_rgb(0_0_0/0.45)] md:text-2xl"
            >
              Watch Video
            </span>
            <span className="sr-only">
              {label}: {title}
            </span>
          </span>
        </span>
      </a>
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

/**
 * The original hero's "Watch Video": a plain white 60px circle with a dark
 * play icon and soft shadow (turns red on hover), and the label in the
 * theme's script face. Opens the same modal.
 */
export function VideoButton({
  youtubeId,
  title,
  label = "Watch video",
  className,
}: Omit<VideoModalProps, "poster">) {
  const dialog = useLazyDialog();
  const trigger = useRef<HTMLAnchorElement>(null);
  return (
    <>
      <a
        ref={trigger}
        href={watchUrl(youtubeId)}
        aria-haspopup="dialog"
        onClick={dialog.show}
        className={cn(
          "group/video inline-flex cursor-pointer items-center gap-4 rounded-pill text-white focus-visible:outline-offset-4",
          className,
        )}
      >
        <span className="grid size-12 place-items-center rounded-pill bg-white text-[#2c2c2c] shadow-[0_0_30px_rgb(12_0_4/0.36)] transition-colors duration-300 group-hover/video:bg-red-strong group-hover/video:text-white md:size-15">
          <Play
            aria-hidden="true"
            className="size-4 translate-x-px fill-current md:size-5"
          />
        </span>
        <span className="font-script text-xl leading-none md:text-2xl">
          {label}
        </span>
        <span className="sr-only">: {title}</span>
      </a>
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
