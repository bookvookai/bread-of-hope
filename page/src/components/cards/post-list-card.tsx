import { ArrowRight, CalendarDays } from "lucide-react";
import Link from "next/link";
import { MediaImage } from "@/components/media/media-image";
import type { Post } from "@/content/schema";
import { formatDate } from "@/lib/utils";

/**
 * The original blog list card: a wide photo with a white panel set into its
 * foot holding the date, title, excerpt and an outlined red "Read more".
 *
 * Built on: the real excerpt (the original showed theme filler text), the
 * category beside the date, and a hover where the photo zooms, the title
 * turns red and the button fills. The whole card is one link.
 */
export function PostListCard({
  post,
  categoryLabel,
}: {
  post: Pick<Post, "slug" | "title" | "excerpt" | "mainImage" | "publishedAt">;
  categoryLabel?: string;
}) {
  return (
    <article className="group relative">
      <div className="overflow-hidden">
        <MediaImage
          media={{ ...post.mainImage, aspect: "16/9" }}
          sizes="(min-width: 1024px) 48rem, 100vw"
          imgClassName="transition-transform duration-700 ease-out-expo group-hover:scale-105"
        />
      </div>
      <div className="relative mx-4 -mt-16 bg-white p-6 shadow-card transition-shadow duration-300 group-hover:shadow-lift sm:mx-8 md:p-9">
        <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
          <span className="flex items-center gap-1.5">
            <CalendarDays aria-hidden="true" className="size-4 text-red" />
            <time dateTime={post.publishedAt}>
              {formatDate(post.publishedAt)}
            </time>
          </span>
          {categoryLabel && (
            <span className="font-semibold text-teal-strong">
              {categoryLabel}
            </span>
          )}
        </p>
        <h2 className="mt-3 font-display text-[clamp(1.25rem,1.1rem+0.6vw,1.625rem)] leading-snug font-extrabold text-pine transition-colors duration-200 group-hover:text-red-strong">
          <Link
            href={`/news/${post.slug}`}
            className="after:absolute after:inset-0 focus-visible:outline-none after:focus-visible:outline-2 after:focus-visible:outline-offset-4 after:focus-visible:outline-teal-strong"
          >
            {post.title}
          </Link>
        </h2>
        <p className="mt-3 line-clamp-3 text-muted">{post.excerpt}</p>
        <span
          aria-hidden="true"
          className="mt-6 inline-flex h-11 items-center gap-2 border-2 border-red-strong px-5 font-display text-sm font-bold tracking-wide text-red-strong uppercase transition-colors duration-300 group-hover:bg-red-strong group-hover:text-white"
        >
          Read more
          <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
        </span>
      </div>
    </article>
  );
}
