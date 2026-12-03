import { cacheLife, cacheTag } from "next/cache";
import { collections } from "@/content";
import type { Testimonial } from "@/content/schema";

export async function getPostCategories() {
  "use cache";
  cacheLife("max");
  cacheTag("post");
  return collections.postCategories;
}

/** Newest first. */
export async function getPosts({ limit }: { limit?: number } = {}) {
  "use cache";
  cacheLife("max");
  cacheTag("post");
  const sorted = [...collections.posts].sort((a, b) =>
    b.publishedAt.localeCompare(a.publishedAt),
  );
  return limit ? sorted.slice(0, limit) : sorted;
}

export async function getPost(slug: string) {
  "use cache";
  cacheLife("max");
  cacheTag("post");
  return collections.posts.find((p) => p.slug === slug) ?? null;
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
  return collections.testimonials
    .filter((t) => !featuredOn || t.featuredOn.includes(featuredOn))
    .map((t): ResolvedTestimonial => {
      const person = t.person
        ? collections.people.find((p) => p.slug === t.person)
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
  "use cache";
  cacheLife("max");
  cacheTag("post");
  const post = collections.posts.find((p) => p.slug === slug);
  if (!post) return [];
  return collections.posts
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
