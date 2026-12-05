import { ChevronsRight } from "lucide-react";
import Link from "next/link";
import type { Post } from "@/content/schema";
import { MediaImage } from "@/components/media/media-image";
import { cn, formatDate } from "@/lib/utils";

type PostCardProps = {
  post: Pick<Post, "slug" | "title" | "excerpt" | "mainImage" | "publishedAt">;
  categoryLabel?: string;
  className?: string;
};

/**
 * News card in the family of the other cards, keeping the original blog
 * card's signatures: the red date block on the photo's corner ("03 MAY")
 * and the "Read more" link with red double chevrons. Square corners, soft
 * shadow, dark-teal title; the whole card is one link and lifts on hover.
 */
export function PostCard({ post, categoryLabel, className }: PostCardProps) {
  const d = new Date(`${post.publishedAt.slice(0, 10)}T12:00:00Z`);
  const day = String(d.getUTCDate()).padStart(2, "0");
  const month = d.toLocaleString("en-US", { month: "short", timeZone: "UTC" });
  const year = d.getUTCFullYear();
  return (
    <article
      className={cn(
        "group relative flex h-full flex-col bg-white shadow-[0_10px_20px_rgb(76_76_76/0.08)] transition-[translate,box-shadow] duration-300 ease-out-expo hover:-translate-y-1.5 hover:shadow-lift",
        className,
      )}
    >
      <div className="relative overflow-hidden">
        <MediaImage
          media={{ ...post.mainImage, aspect: "3/2" }}
          sizes="(min-width: 1024px) 24rem, (min-width: 640px) 50vw, 100vw"
          imgClassName="transition-transform duration-700 ease-out-expo group-hover:scale-105"
        />
        <time
          dateTime={post.publishedAt}
          className="absolute right-0 bottom-0 flex flex-col items-center bg-red-strong px-3.5 pt-2.5 pb-2 leading-none font-extrabold text-white uppercase"
        >
          <span aria-hidden="true" className="text-lg">
            {day}
          </span>
          <span
            aria-hidden="true"
            className="mt-1 text-[0.6875rem] tracking-[0.15em]"
          >
            {month}
          </span>
          <span className="sr-only">{formatDate(post.publishedAt)}</span>
        </time>
      </div>

      <div className="flex flex-1 flex-col px-6 pt-5 pb-5">
        <p className="flex items-center gap-2.5 text-[0.8125rem] font-medium text-muted">
          {categoryLabel && (
            <>
              <span className="font-semibold text-teal-strong">
                {categoryLabel}
              </span>
              <span aria-hidden="true" className="size-1 rounded-full bg-red" />
            </>
          )}
          <span aria-hidden="true">{year}</span>
        </p>
        <h3 className="mt-2 text-[1.0625rem] leading-snug font-extrabold text-pine transition-colors duration-200 group-hover:text-red-strong">
          <Link
            href={`/news/${post.slug}`}
            className="after:absolute after:inset-0 focus-visible:outline-none after:focus-visible:outline-2 after:focus-visible:outline-offset-4 after:focus-visible:outline-teal-strong"
          >
            {post.title}
          </Link>
        </h3>
        <p className="mt-2.5 mb-5 line-clamp-2 text-sm leading-6 text-muted">
          {post.excerpt}
        </p>
        <p
          aria-hidden="true"
          className="mt-auto flex items-center gap-1.5 border-t border-line pt-3.5 text-[0.6875rem] font-extrabold tracking-[0.15em] text-pine uppercase"
        >
          <ChevronsRight className="size-4 text-red-strong transition-transform duration-300 ease-out-expo group-hover:translate-x-1" />
          Read more
        </p>
      </div>
    </article>
  );
}
