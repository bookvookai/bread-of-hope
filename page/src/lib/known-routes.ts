/**
 * Slugs that exist for each dynamic route, checked in src/proxy.ts.
 *
 * Why: with Cache Components the page shell streams first with a 200, so a
 * `notFound()` inside a page for an unknown slug can only add `noindex`
 * (a "soft 404"). Checking here, before rendering, returns a real 404.
 * Add each new dynamic route here in the phase that builds it.
 *
 * Imports the raw data files (no zod) to keep the proxy light. Phase 8 swaps
 * this for a cached slug list from Sanity.
 */
import { campaigns } from "@/content/data/campaigns";
import { events } from "@/content/data/events";
import { jobs } from "@/content/data/jobs";
import { posts } from "@/content/data/posts";
import { programmes } from "@/content/data/programmes";

const dynamicRoutes: { prefix: string; slugs: Set<string> }[] = [
  { prefix: "/careers/", slugs: new Set(jobs.map((j) => j.slug)) },
  { prefix: "/programs/", slugs: new Set(programmes.map((p) => p.slug)) },
  { prefix: "/news/", slugs: new Set(posts.map((p) => p.slug)) },
  { prefix: "/events/", slugs: new Set(events.map((e) => e.slug)) },
  {
    prefix: "/campaigns/",
    slugs: new Set(
      campaigns
        .filter((c) => c.status === "active" || c.status === "closed")
        .map((c) => c.slug),
    ),
  },
];

/** `false` when the path is a known dynamic route but the slug doesn't exist. */
export function isKnownDynamicPath(pathname: string): boolean {
  for (const { prefix, slugs } of dynamicRoutes) {
    if (pathname.startsWith(prefix)) {
      const rest = pathname.slice(prefix.length).replace(/\/+$/, "");
      if (!rest || rest.includes("/")) return true; // not a single-slug path; let routing decide
      return slugs.has(rest);
    }
  }
  return true;
}
