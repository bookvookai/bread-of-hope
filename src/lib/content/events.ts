import { cacheLife, cacheTag } from "next/cache";
import { collections } from "@/content";

/**
 * All events, soonest first. The upcoming/past split depends on "now", so it
 * happens at request time in the page (P3), outside this cache.
 */
export async function getEvents() {
  "use cache";
  cacheLife("max");
  cacheTag("event");
  return [...collections.events].sort((a, b) => a.start.localeCompare(b.start));
}

export async function getEvent(slug: string) {
  "use cache";
  cacheLife("max");
  cacheTag("event");
  return collections.events.find((e) => e.slug === slug) ?? null;
}
