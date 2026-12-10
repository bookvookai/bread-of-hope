"use client";

import Image, { type ImageLoaderProps, type ImageProps } from "next/image";

/**
 * Sanity photos are resized by Sanity's image CDN (it serves the width the
 * browser asks for, as WebP/AVIF), so our server never downloads and
 * re-encodes them. Local files still go through Next's optimizer.
 */
function sanityLoader({ src, width, quality }: ImageLoaderProps) {
  const url = new URL(src);
  url.searchParams.set("w", String(width));
  url.searchParams.set("q", String(quality ?? 75));
  url.searchParams.set("fit", "max");
  url.searchParams.set("auto", "format");
  return url.toString();
}

export function ContentImage({ alt, loader, ...props }: ImageProps) {
  const fromSanity =
    typeof props.src === "string" &&
    props.src.startsWith("https://cdn.sanity.io/");
  return (
    <Image alt={alt} {...props} loader={fromSanity ? sanityLoader : loader} />
  );
}
