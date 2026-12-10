import { z } from "zod";
import * as s from "@/content/schema";
import { toMedia, type RawImage } from "../lib/image";
import type { CAMPAIGNS_QUERY_RESULT } from "../types";

/**
 * Sanity results → the site's content types, checked with the zod schemas
 * in src/content/schema.ts. Shared by the cached loaders (./content.ts)
 * and the uncached ones for scripts and webhooks (./fresh.ts).
 */

/** Sanity returns `null` for empty fields; zod's `.optional()` wants them absent. */
export function dropNulls<T>(value: T): T {
  if (Array.isArray(value)) return value.map(dropNulls) as T;
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value))
      if (v !== null) out[k] = dropNulls(v);
    return out as T;
  }
  return value;
}

export function parse<T extends z.ZodType>(
  name: string,
  schema: T,
  value: unknown,
): z.output<T> | null {
  const result = schema.safeParse(dropNulls(value));
  if (result.success) return result.data;
  // A half-finished document shouldn't take the page down: log it and fall back.
  console.error(
    `Sanity "${name}" doesn't match the site's schema:
${z.prettifyError(result.error)}`,
  );
  return null;
}

/** Campaigns; one that doesn't validate is skipped rather than hiding all of them. */
export function toCampaigns(raw: CAMPAIGNS_QUERY_RESULT): s.Campaign[] {
  return raw.flatMap((c) => {
    const parsed = parse(`campaign ${c.slug}`, s.campaign, {
      ...c,
      heroImage: toMedia(c.heroImage as RawImage),
      gallery: (c.gallery ?? [])
        .map((m) => toMedia(m as RawImage))
        .filter(Boolean),
    });
    return parsed ? [parsed] : [];
  });
}

/** A YouTube share/watch link (or a bare ID) → the 11-character video ID. */
export function youtubeIdFrom(value: string | null | undefined) {
  const v = value?.trim();
  if (!v) return undefined;
  if (/^[A-Za-z0-9_-]{11}$/.test(v)) return v;
  return v.match(
    /(?:[?&]v=|youtu\.be\/|\/shorts\/|\/embed\/|\/live\/)([A-Za-z0-9_-]{11})/,
  )?.[1];
}
