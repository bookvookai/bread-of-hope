import { cacheLife, cacheTag } from "next/cache";
import type { Testimonial } from "@/content/schema";
import {
  loadPeople,
  loadPostCategories,
  loadPosts,
  loadTestimonials,
} from "@/sanity/data/content";

async function allPosts() {
  "use cache";
  cacheLife("max");
  cacheTag("post");
  const posts = await loadPosts(["post"]);
  return [...posts].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

export async function getPostCategories() {
  "use cache";
  cacheLife("max");
  cacheTag("post");
  return loadPostCategories(["post"]);
}

/** Newest first. */
export async function getPosts({ limit }: { limit?: number } = {}) {
  const sorted = await allPosts();
  return limit ? sorted.slice(0, limit) : sorted;
}

export async function getPost(slug: string) {
  return (await allPosts()).find((p) => p.slug === slug) ?? null;
}

export type ResolvedTestimonial = Omit<Testimonial, "person"> & {
  name: string;
  descriptor?: string;
};

/** Testimonials with the speaker resolved from `people` when linked. */
export async function getTestimonials({
  featuredOn,
}: { featuredOn?: Testimonial["featuredOn"][number] } = {}) {
  "use cache";
  cacheLife("max");
  cacheTag("testimonial", "person");
  const [testimonials, people] = await Promise.all([
    loadTestimonials(["testimonial"]),
    loadPeople(["person"]),
  ]);
  return testimonials
    .filter((t) => !featuredOn || t.featuredOn.includes(featuredOn))
    .map((t): ResolvedTestimonial => {
      const person = t.person
        ? people.find((p) => p.slug === t.person)
        : undefined;
      const role = person?.roles.find((r) => r.current) ?? person?.roles[0];
      return {
        ...t,
        name: person?.name ?? t.name ?? "Anonymous",
        descriptor: t.descriptor ?? role?.title,
        photo: t.photo ?? person?.photo,
      };
    });
}

/** Up to `limit` other posts, preferring shared categories, then newest. */
export async function getRelatedPosts(slug: string, limit = 3) {
  const posts = await allPosts();
  const post = posts.find((p) => p.slug === slug);
  if (!post) return [];
  return posts
    .filter((p) => p.slug !== slug)
    .map((p) => ({
      p,
      score: p.categories.filter((c) => post.categories.includes(c)).length,
    }))
    .sort(
      (a, b) =>
        b.score - a.score || b.p.publishedAt.localeCompare(a.p.publishedAt),
    )
    .slice(0, limit)
    .map(({ p }) => p);
}
