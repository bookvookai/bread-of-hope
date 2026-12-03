import { cacheLife, cacheTag } from "next/cache";
import { collections } from "@/content";
import { eventStart, isUpcoming } from "@/lib/events";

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

/**
 * Events split by "now". Cached for an hour so pages stay static yet roll
 * over to "past" on their own (Cache Components can't read the clock in a
 * prerender without a cache boundary).
 */
export async function getEventsByTime() {
  "use cache";
  cacheLife("hours");
  cacheTag("event");
  const now = new Date();
  const all = [...collections.events].sort(
    (a, b) => eventStart(a).getTime() - eventStart(b).getTime(),
  );
  return {
    upcoming: all.filter((e) => isUpcoming(e, now)),
    past: all.filter((e) => !isUpcoming(e, now)).reverse(),
    asOf: now.toISOString(),
  };
}
