import { createImageUrlBuilder } from "@sanity/image-url";
import type { MediaRef } from "@/content/schema";
import { dataset, projectId } from "../env";

const builder = createImageUrlBuilder({
  projectId: projectId || "unset",
  dataset,
});

/** A `contentImage` as the queries project it. */
export type RawImage = {
  alt?: string | null;
  slot?: string | null;
  aspect?: string | null;
  kind?: string | null;
  image?: {
    crop?: {
      top?: number | null;
      bottom?: number | null;
      left?: number | null;
      right?: number | null;
    } | null;
    hotspot?: { x?: number | null; y?: number | null } | null;
    asset?: {
      _id?: string | null;
      metadata?: {
        lqip?: string | null;
        dimensions?: { width?: number | null; height?: number | null } | null;
      } | null;
    } | null;
  } | null;
} | null;

/**
 * A Sanity image as the site's `MediaRef`. The URL keeps the editor's crop;
 * the hotspot becomes the focal point. Images without a file keep their
 * old slot, so the site falls back to the local photo or a placeholder.
 */
export function toMedia(raw: RawImage | undefined): MediaRef | undefined {
  if (!raw) return undefined;
  const asset = raw.image?.asset;
  const dims = asset?.metadata?.dimensions;
  const crop = raw.image?.crop;
  const hotspot = raw.image?.hotspot;
  const keepX = 1 - (crop?.left ?? 0) - (crop?.right ?? 0);
  const keepY = 1 - (crop?.top ?? 0) - (crop?.bottom ?? 0);

  const image =
    asset?._id && dims?.width && dims.height
      ? {
          src: builder
            .image({
              asset: { _ref: asset._id },
              crop: crop
                ? {
                    top: crop.top ?? 0,
                    bottom: crop.bottom ?? 0,
                    left: crop.left ?? 0,
                    right: crop.right ?? 0,
                  }
                : undefined,
            })
            .url(),
          width: Math.round(dims.width * keepX),
          height: Math.round(dims.height * keepY),
          lqip: asset.metadata?.lqip ?? undefined,
        }
      : undefined;

  return {
    slot:
      raw.slot ||
      `sanity.${asset?._id ?? "missing"}`
        .replace(/[^a-z0-9.-]/gi, "-")
        .toLowerCase(),
    alt: raw.alt ?? "",
    ...(raw.aspect ? { aspect: raw.aspect as MediaRef["aspect"] } : {}),
    ...(raw.kind ? { kind: raw.kind as MediaRef["kind"] } : {}),
    ...(hotspot?.x != null && hotspot.y != null
      ? {
          focal: `${Math.round(hotspot.x * 100)}% ${Math.round(hotspot.y * 100)}%`,
        }
      : {}),
    ...(image ? { image } : {}),
  };
}
