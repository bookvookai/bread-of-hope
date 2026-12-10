import { cacheLife, cacheTag } from "next/cache";
import type { Person } from "@/content/schema";
import { loadPartners, loadPeople } from "@/sanity/data/content";

export async function getPeople({
  group,
}: { group?: Person["groups"][number] } = {}) {
  "use cache";
  cacheLife("max");
  cacheTag("person");
  const people = await loadPeople(["person"]);
  return people
    .filter((p) => p.showOnTeamPage && (!group || p.groups.includes(group)))
    .sort((a, b) => a.order - b.order);
}

export async function getPartners() {
  "use cache";
  cacheLife("max");
  cacheTag("partner");
  const partners = await loadPartners(["partner"]);
  return [...partners].sort((a, b) => a.order - b.order);
}
