import { cacheLife, cacheTag } from "next/cache";
import { loadGalleryAlbums, loadJobs } from "@/sanity/data/content";

async function allJobs() {
  "use cache";
  cacheLife("max");
  cacheTag("job");
  return loadJobs(["job"]);
}

export async function getGalleryAlbums() {
  "use cache";
  cacheLife("max");
  cacheTag("gallery");
  const albums = await loadGalleryAlbums(["gallery"]);
  return [...albums].sort((a, b) => a.order - b.order);
}

export async function getJobs({ openOnly = true } = {}) {
  return (await allJobs()).filter((j) => !openOnly || j.status === "open");
}

export async function getJob(slug: string) {
  return (await allJobs()).find((j) => j.slug === slug) ?? null;
}
