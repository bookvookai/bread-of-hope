import type { MediaRef, MediaRefResolved } from "./schema";

/**
 * Apply MediaRef defaults without zod, so client components that render
 * images don't pull zod into the browser bundle. Must mirror the
 * `.default()`s on `mediaRef` in schema.ts.
 */
export function resolveMedia(ref: MediaRef): MediaRefResolved {
  return {
    aspect: "3/2",
    kind: "photo",
    minWidth: 1600,
    ...ref,
  } as MediaRefResolved;
}
