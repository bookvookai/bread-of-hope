import { cacheLife, cacheTag } from "next/cache";
import type { DonationPages, ImpactStat, Pages } from "@/content/schema";
import {
  loadDonationPages,
  loadFocusAreas,
  loadImpactStats,
  loadLegalPages,
  loadPage,
  loadSiteSettings,
} from "@/sanity/data/content";

/* Site-wide settings and page copy, all edited in the Studio. */

export async function getSiteSettings() {
  "use cache";
  cacheLife("max");
  cacheTag("site");
  return loadSiteSettings(["site"]);
}

type StatPage = ImpactStat["showOn"][number];

/** All stats, or only those flagged for a page (in content order). */
export async function getImpactStats(page?: StatPage) {
  "use cache";
  cacheLife("max");
  cacheTag("impact-stats");
  const { stats } = await loadImpactStats(["impact-stats"]);
  return page ? stats.filter((s) => s.showOn.includes(page)) : stats;
}

export async function getFocusAreas() {
  "use cache";
  cacheLife("max");
  cacheTag("site", "focus-area");
  const areas = await loadFocusAreas(["focus-area"]);
  return [...areas].sort((a, b) => a.order - b.order);
}

export async function getLegalPage(slug: string) {
  "use cache";
  cacheLife("max");
  cacheTag("legal");
  const pages = await loadLegalPages(["legal"]);
  return pages.find((p) => p.slug === slug) ?? null;
}

/** Page-level copy for a singleton page (hero, section headings, CTAs). */
export async function getPage<K extends keyof Pages>(
  name: K,
): Promise<Pages[K]> {
  "use cache";
  cacheLife("max");
  cacheTag("page", `page:${name}`);
  return loadPage(name, ["page", `page:${name}`]);
}

/** Words on /donate, the Stripe return pages and /donor. */
export async function getDonationPages(): Promise<DonationPages> {
  "use cache";
  cacheLife("max");
  cacheTag("page", "page:donation");
  return loadDonationPages(["page", "page:donation"]);
}
