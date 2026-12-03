import { cacheLife, cacheTag } from "next/cache";
import { collections } from "@/content";
import type { Person } from "@/content/schema";

export async function getPeople({
  group,
}: { group?: Person["groups"][number] } = {}) {
  "use cache";
  cacheLife("max");
  cacheTag("person");
  return collections.people
    .filter((p) => p.showOnTeamPage && (!group || p.groups.includes(group)))
    .sort((a, b) => a.order - b.order);
}

export async function getPartners() {
  "use cache";
  cacheLife("max");
  cacheTag("partner");
  return [...collections.partners].sort((a, b) => a.order - b.order);
}
