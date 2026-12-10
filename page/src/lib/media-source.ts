import "server-only";
import type { MediaRef } from "@/content/schema";
import { mediaSources } from "@/content/media-sources";

/** The real file behind a content image: its Sanity photo, else the local file. */
export const sourceOf = (ref: MediaRef) => ref.image ?? mediaSources[ref.slot];
