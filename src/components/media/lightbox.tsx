"use client";

import Lightbox from "yet-another-react-lightbox";
import Captions from "yet-another-react-lightbox/plugins/captions";
import Counter from "yet-another-react-lightbox/plugins/counter";
import "yet-another-react-lightbox/styles.css";
import "yet-another-react-lightbox/plugins/captions.css";
import "yet-another-react-lightbox/plugins/counter.css";
import type { MediaRefResolved } from "@/content/schema";
import { Placeholder } from "./placeholder";

declare module "yet-another-react-lightbox" {
  interface SlideImage {
    /** Set when there is no real file yet: we render our placeholder instead. */
    media?: MediaRefResolved;
  }
}

export type LightboxSlide = {
  src: string;
  width?: number;
  height?: number;
  alt: string;
  title?: string;
  description?: string;
  media?: MediaRefResolved;
};

type Props = {
  slides: LightboxSlide[];
  index: number;
  open: boolean;
  onClose: () => void;
};

/**
 * Full-screen photo viewer (keyboard, swipe, captions, counter).
 * Loaded lazily by <GalleryGrid> only when a photo is opened.
 */
export default function PhotoLightbox({ slides, index, open, onClose }: Props) {
  return (
    <Lightbox
      open={open}
      close={onClose}
      index={index}
      slides={slides}
      plugins={[Captions, Counter]}
      captions={{ descriptionTextAlign: "center" }}
      styles={{ container: { backgroundColor: "rgba(0, 10, 12, 0.94)" } }}
      controller={{ closeOnBackdropClick: true }}
      render={{
        slide: ({ slide }) =>
          !slide.src && "media" in slide && slide.media ? (
            <div
              className="w-[min(90vw,64rem)] overflow-hidden rounded-card"
              style={{ aspectRatio: slide.media.aspect }}
            >
              <Placeholder media={slide.media} />
            </div>
          ) : undefined,
      }}
    />
  );
}
