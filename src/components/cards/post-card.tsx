import Link from "next/link";
import type { Post } from "@/content/schema";
import { MediaImage } from "@/components/media/media-image";
import { cn, formatDate } from "@/lib/utils";

type PostCardProps = {
  post: Pick<Post, "slug" | "title" | "excerpt" | "mainImage" | "publishedAt">;
  categoryLabel?: string;
  className?: string;
};

export function PostCard({ post, categoryLabel, className }: PostCardProps) {
  return (
    <article
      className={cn("group relative flex h-full flex-col gap-5", className)}
    >
      <div className="overflow-hidden rounded-card">
        <MediaImage
          media={{ ...post.mainImage, aspect: "3/2" }}
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          imgClassName="transition-transform duration-700 ease-out-expo group-hover:scale-105"
        />
      </div>
      <div className="flex flex-col gap-3">
        <p className="flex items-center gap-3 text-sm font-medium text-muted">
          <time dateTime={post.publishedAt}>
            {formatDate(post.publishedAt)}
          </time>
          {categoryLabel && (
            <>
              <span aria-hidden="true" className="size-1 rounded-full bg-red" />
              <span className="text-teal-strong">{categoryLabel}</span>
            </>
          )}
        </p>
        <h3 className="font-display text-xl font-extrabold transition-colors group-hover:text-teal-strong">
          <Link
            href={`/news/${post.slug}`}
            className="after:absolute after:inset-0"
          >
            {post.title}
          </Link>
        </h3>
        <p className="line-clamp-3 text-muted">{post.excerpt}</p>
      </div>
    </article>
  );
}
