import { cacheLife, cacheTag } from "next/cache";
import { collections } from "@/content";

export async function getProgrammeCategories() {
  "use cache";
  cacheLife("max");
  cacheTag("programme");
  return collections.programmeCategories;
}

/** Programmes in display order. `includeUnlisted` also returns ones hidden from the grid. */
export async function getProgrammes({ includeUnlisted = false } = {}) {
  "use cache";
  cacheLife("max");
  cacheTag("programme");
  return collections.programmes
    .filter((p) => includeUnlisted || p.listed)
    .sort((a, b) => a.order - b.order);
}

export async function getProgramme(slug: string) {
  "use cache";
  cacheLife("max");
  cacheTag("programme");
  return collections.programmes.find((p) => p.slug === slug) ?? null;
}

/** Map category slugs → titles for a programme (for badges). */
export async function getCategoryLabels(slugs: string[]) {
  const categories = await getProgrammeCategories();
  return slugs.map((s) => categories.find((c) => c.slug === s)?.title ?? s);
}
