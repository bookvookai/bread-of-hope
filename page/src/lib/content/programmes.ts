import { cacheLife, cacheTag } from "next/cache";
import { loadProgrammeCategories, loadProgrammes } from "@/sanity/data/content";

async function allProgrammes() {
  "use cache";
  cacheLife("max");
  cacheTag("programme");
  const programmes = await loadProgrammes(["programme"]);
  return [...programmes].sort((a, b) => a.order - b.order);
}

export async function getProgrammeCategories() {
  "use cache";
  cacheLife("max");
  cacheTag("programme");
  return loadProgrammeCategories(["programme"]);
}

/** Programmes in display order. `includeUnlisted` also returns ones hidden from the grid. */
export async function getProgrammes({ includeUnlisted = false } = {}) {
  return (await allProgrammes()).filter((p) => includeUnlisted || p.listed);
}

export async function getProgramme(slug: string) {
  return (await allProgrammes()).find((p) => p.slug === slug) ?? null;
}

/** Map category slugs → titles for a programme (for badges). */
export async function getCategoryLabels(slugs: string[]) {
  const categories = await getProgrammeCategories();
  return slugs.map((s) => categories.find((c) => c.slug === s)?.title ?? s);
}
