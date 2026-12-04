"use client";

import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { X } from "lucide-react";

type VideoDialogProps = {
  youtubeId: string;
  title: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Element that gets focus back when the dialog closes. */
  returnFocus: React.RefObject<HTMLButtonElement | null>;
};

/**
 * The YouTube modal itself. Loaded on demand by <VideoModal>/<VideoButton>
 * (next/dynamic), so Base UI's dialog code isn't part of the initial page.
 */
export default function VideoDialog({
  youtubeId,
  title,
  open,
  onOpenChange,
  returnFocus,
}: VideoDialogProps) {
  return (
    <BaseDialog.Root open={open} onOpenChange={onOpenChange}>
      <BaseDialog.Portal>
        <BaseDialog.Backdrop className="fixed inset-0 z-50 min-h-dvh bg-ink/85 transition-opacity duration-300 ease-out-expo data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <BaseDialog.Viewport className="fixed inset-0 z-50 grid place-items-center overflow-y-auto p-4 sm:p-6">
          <BaseDialog.Popup
            finalFocus={returnFocus}
            className="relative w-full max-w-5xl text-white transition-[opacity,scale] duration-300 ease-out-expo outline-none data-ending-style:scale-[0.97] data-ending-style:opacity-0 data-starting-style:scale-[0.97] data-starting-style:opacity-0"
          >
            <BaseDialog.Title className="sr-only">{title}</BaseDialog.Title>
            <div className="aspect-video w-full overflow-hidden rounded-2xl bg-ink">
              {open && (
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0&modestbranding=1`}
                  title={title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="h-full w-full"
                />
              )}
            </div>
            <BaseDialog.Close
              aria-label="Close"
              className="absolute -top-12 right-0 grid size-10 place-items-center rounded-pill bg-white/10 text-white transition-colors hover:bg-white/20"
            >
              <X aria-hidden="true" className="size-5" />
            </BaseDialog.Close>
          </BaseDialog.Popup>
        </BaseDialog.Viewport>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
}
