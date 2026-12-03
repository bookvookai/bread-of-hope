/**
 * Validated local content. Importing this module parses every data file with
 * its zod schema, so invalid content fails `next build` and `content:check`.
 *
 * Pages/components must NOT import this directly — use the accessors in
 * src/lib/content/*, which is the seam Phase 8 swaps for Sanity (GROQ).
 */
import { z } from "zod";
import * as data from "./data";
import * as s from "./schema";

function parse<T extends z.ZodType>(
  name: string,
  schema: T,
  value: unknown,
): z.output<T> {
  const result = schema.safeParse(value);
  if (!result.success) {
    throw new Error(
      `Invalid content in "${name}":\n${z.prettifyError(result.error)}`,
    );
  }
  return result.data;
}

export const collections = {
  siteSettings: parse("siteSettings", s.siteSettings, data.siteSettings),
  impactStats: parse("impactStats", s.impactStats, data.impactStats),
  programmeCategories: parse(
    "programmeCategories",
    z.array(s.programmeCategory),
    data.programmeCategories,
  ),
  focusAreas: parse("focusAreas", z.array(s.focusArea), data.focusAreas),
  programmes: parse("programmes", z.array(s.programme), data.programmes),
  campaigns: parse("campaigns", z.array(s.campaign), data.campaigns),
  postCategories: parse(
    "postCategories",
    z.array(s.postCategory),
    data.postCategories,
  ),
  posts: parse("posts", z.array(s.post), data.posts),
  events: parse("events", z.array(s.event), data.events),
  people: parse("people", z.array(s.person), data.people),
  testimonials: parse(
    "testimonials",
    z.array(s.testimonial),
    data.testimonials,
  ),
  partners: parse("partners", z.array(s.partner), data.partners),
  galleryAlbums: parse(
    "galleryAlbums",
    z.array(s.galleryAlbum),
    data.galleryAlbums,
  ),
  jobs: parse("jobs", z.array(s.job), data.jobs),
  legalPages: parse("legalPages", z.array(s.legalPage), data.legalPages),
  pages: parse("pages", s.pages, data.pages),
  redirects: parse("redirects", z.array(s.redirect), data.redirects),
};

export type Collections = typeof collections;

/** Every document as `{ type, id, doc }` (used by scripts). */
export function documents() {
  const out: { type: string; id: string; doc: unknown }[] = [];
  for (const [type, value] of Object.entries(collections)) {
    if (type === "pages") {
      for (const [name, page] of Object.entries(value))
        out.push({ type: "page", id: name, doc: page });
    } else if (Array.isArray(value)) {
      for (const doc of value as { slug?: string; id?: string }[])
        out.push({ type, id: doc.slug ?? doc.id ?? "?", doc });
    } else {
      out.push({ type, id: type, doc: value });
    }
  }
  return out;
}
