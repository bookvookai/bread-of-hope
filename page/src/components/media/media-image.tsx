import { resolveMedia } from "@/content/media";
import type { MediaRef } from "@/content/schema";
import { mediaSources } from "@/content/media-sources";
import { cn } from "@/lib/utils";
import { ContentImage } from "./content-image";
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
 * The only way to render content images: the Sanity photo when the content
 * has one, else the file in `media-sources.ts`, else a same-size branded
 * placeholder.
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
  const source = media.image ?? mediaSources[media.slot];
  const lqip = media.image?.lqip;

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
        <ContentImage
          src={source.src}
          alt={media.alt}
          fill
          sizes={sizes}
          preload={preload}
          loading={preload ? "eager" : "lazy"}
          placeholder={lqip ? "blur" : undefined}
          blurDataURL={lqip}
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
