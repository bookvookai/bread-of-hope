import { cacheLife, cacheTag } from "next/cache";
import { collections } from "@/content";
import type { ImpactStat, Pages } from "@/content/schema";

export async function getSiteSettings() {
  "use cache";
  cacheLife("max");
  cacheTag("site");
  return collections.siteSettings;
}

type StatPage = ImpactStat["showOn"][number];

/** All stats, or only those flagged for a page (in content order). */
export async function getImpactStats(page?: StatPage) {
  "use cache";
  cacheLife("max");
  cacheTag("impact-stats");
  const { stats } = collections.impactStats;
  return page ? stats.filter((s) => s.showOn.includes(page)) : stats;
}

export async function getFocusAreas() {
  "use cache";
  cacheLife("max");
  cacheTag("site");
  return [...collections.focusAreas].sort((a, b) => a.order - b.order);
}

export async function getLegalPage(slug: string) {
  "use cache";
  cacheLife("max");
  cacheTag("legal");
  return collections.legalPages.find((p) => p.slug === slug) ?? null;
}

/** Page-level copy for a singleton page (hero, section headings, CTAs). */
export async function getPage<K extends keyof Pages>(
  name: K,
): Promise<Pages[K]> {
  "use cache";
  cacheLife("max");
  cacheTag("page", `page:${name}`);
  return collections.pages[name];
}
