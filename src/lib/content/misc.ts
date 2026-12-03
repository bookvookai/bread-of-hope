import { cacheLife, cacheTag } from "next/cache";
import { collections } from "@/content";

export async function getGalleryAlbums() {
  "use cache";
  cacheLife("max");
  cacheTag("gallery");
  return [...collections.galleryAlbums].sort((a, b) => a.order - b.order);
}

export async function getJobs({ openOnly = true } = {}) {
  "use cache";
  cacheLife("max");
  cacheTag("job");
  return collections.jobs.filter((j) => !openOnly || j.status === "open");
}

export async function getJob(slug: string) {
  "use cache";
  cacheLife("max");
  cacheTag("job");
  return collections.jobs.find((j) => j.slug === slug) ?? null;
}
