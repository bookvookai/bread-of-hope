import "server-only";
import { defineLive } from "next-sanity/live";
import { sanityConfigured } from "../env";
import { client } from "./client";

/**
 * Live content. `sanityFetch` tags each result with the documents it read;
 * `<SanityLive />` (root layout) listens to Sanity and expires exactly those
 * tags when one is published, so open pages update within seconds. The
 * publish webhook (/api/sanity/webhook) does the same for our own tags when
 * nobody has the site open.
 *
 * Only published content is shown, so no tokens are needed. All website
 * content lives in Sanity, so the site can't run without it.
 */
const { sanityFetch, SanityLive } = defineLive({
  client,
  serverToken: false,
  browserToken: false,
});

export { SanityLive };

/**
 * Fetch published content. Call it inside a `"use cache"` accessor; `tags`
 * are the accessor's cache tags (src/lib/content/README.md).
 */
export async function fetchSanity<const Query extends string>({
  query,
  params = {},
  tags,
}: {
  query: Query;
  params?: Record<string, unknown>;
  tags: string[];
}) {
  if (!sanityConfigured)
    throw new Error(
      "Sanity isn't set up: set NEXT_PUBLIC_SANITY_PROJECT_ID and NEXT_PUBLIC_SANITY_DATASET.",
    );
  const { data } = await sanityFetch({
    query,
    params,
    perspective: "published",
    stega: false,
    tags,
  });
  return data;
}
