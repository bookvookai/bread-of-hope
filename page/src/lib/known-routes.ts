/**
 * Slugs that exist for each dynamic route, checked in src/proxy.ts.
 *
 * Why: with Cache Components the page shell streams first with a 200, so a
 * `notFound()` inside a page for an unknown slug can only add `noindex`
 * (a "soft 404"). Checking here, before rendering, returns a real 404.
 * Add each new dynamic route here in the phase that builds it.
 *
 * Slugs come from Sanity, kept in memory for a minute, so a newly published
 * page is reachable within about a minute. If Sanity can't be reached and
 * there's no earlier list, nothing is 404'd here; the page decides.
 */
import { client } from "@/sanity/lib/client";

const TTL = 60_000;

/** Published slugs of a type (campaigns: only live and ended ones). */
function sanitySlugs(type: string) {
  let cache: { at: number; slugs: Set<string> } | null = null;
  const filter =
    type === "campaign"
      ? `_type == $type && status in ["active", "closed"]`
      : `_type == $type`;
  return async (): Promise<Set<string> | null> => {
    if (cache && Date.now() - cache.at < TTL) return cache.slugs;
    try {
      const slugs = await client
        .withConfig({ useCdn: true })
        .fetch<string[]>(`*[${filter} && defined(slug.current)].slug.current`, {
          type,
        });
      cache = { at: Date.now(), slugs: new Set(slugs) };
    } catch (error) {
      // Sanity unreachable: don't 404 real pages; keep the last list.
      console.error(`[known-routes] ${type} slugs failed`, error);
      return cache?.slugs ?? null;
    }
    return cache.slugs;
  };
}

const dynamicRoutes: {
  prefix: string;
  slugs: () => Promise<Set<string> | null>;
}[] = [
  { prefix: "/campaigns/", slugs: sanitySlugs("campaign") },
  { prefix: "/careers/", slugs: sanitySlugs("job") },
  { prefix: "/programs/", slugs: sanitySlugs("programme") },
  { prefix: "/news/", slugs: sanitySlugs("post") },
  { prefix: "/events/", slugs: sanitySlugs("event") },
];

/** `false` when the path is a known dynamic route but the slug doesn't exist. */
export async function isKnownDynamicPath(pathname: string): Promise<boolean> {
  for (const { prefix, slugs } of dynamicRoutes) {
    if (pathname.startsWith(prefix)) {
      const rest = pathname.slice(prefix.length).replace(/\/+$/, "");
      if (!rest || rest.includes("/")) return true; // not a single-slug path; let routing decide
      return (await slugs())?.has(rest) ?? true;
    }
  }
  return true;
}
