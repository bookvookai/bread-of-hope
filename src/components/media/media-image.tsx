import Image from "next/image";
import { resolveMedia } from "@/content/media";
import type { MediaRef } from "@/content/schema";
import { mediaSources } from "@/content/media-sources";
import { cn } from "@/lib/utils";
import { Placeholder } from "./placeholder";

type MediaImageProps = {
  media: MediaRef;
  /** Responsive sizes hint, e.g. "(min-width: 1024px) 33vw, 100vw". */
  sizes?: string;
  /** Fill the (positioned) parent instead of sizing by aspect ratio. */
  fill?: boolean;
  /** Above-the-fold LCP image: preload + eager. */
  preload?: boolean;
  /** Placeholder text (initials / wordmark) while the asset is missing. */
  placeholderLabel?: string;
  className?: string;
  imgClassName?: string;
};

/**
 * The only way to render content images. Uses the real file from
 * `media-sources.ts` when present, else a same-size branded placeholder.
 */
export function MediaImage({
  media: input,
  sizes = "100vw",
  fill = false,
  preload = false,
  placeholderLabel,
  className,
  imgClassName,
}: MediaImageProps) {
  const media = resolveMedia(input);
  const source = mediaSources[media.slot];

  return (
    <div
      className={cn(
        fill ? "absolute inset-0" : "relative w-full",
        "[container-type:inline-size] overflow-hidden",
        className,
      )}
      style={fill ? undefined : { aspectRatio: media.aspect }}
    >
      {source ? (
        <Image
          src={source.src}
          alt={media.alt}
          fill
          sizes={sizes}
          preload={preload}
          loading={preload ? "eager" : "lazy"}
          className={cn(
            media.kind === "logo" ? "object-contain" : "object-cover",
            imgClassName,
          )}
          style={media.focal ? { objectPosition: media.focal } : undefined}
        />
      ) : (
        <Placeholder media={media} label={placeholderLabel} />
      )}
    </div>
  );
}
