import { ArrowRight, Mail, Phone } from "lucide-react";
import Link from "next/link";
import { MediaImage } from "@/components/media/media-image";
import { Button } from "@/components/ui/button";
import type { MediaRef, Post, PostCategory } from "@/content/schema";
import { cn, formatDate } from "@/lib/utils";

type NewsSidebarProps = {
  posts: Post[];
  categories: PostCategory[];
  contact: { phone?: string; email?: string };
  /** Photo behind the "helping hand" donate box. */
  promoImage?: MediaRef;
  /** Box colour: white boxes on the mist list page, mist boxes on articles. */
  tone?: "white" | "mist";
  /** Article being read: left out of "Recent posts". */
  current?: string;
};

/**
 * The original blog sidebar: All categories, Recent posts, the "Give them a
 * helping hand" donate box and the red contact box.
 *
 * Built on: category counts and links that filter the list, recent posts
 * with dates, a real photo behind the donate box, hover states throughout,
 * and it stays in view while the article scrolls (large screens).
 */
export function NewsSidebar({
  posts,
  categories,
  contact,
  promoImage,
  tone = "white",
  current,
}: NewsSidebarProps) {
  const box = cn("p-7", tone === "white" ? "bg-white" : "bg-mist");
  const heading = (text: string) => (
    <h2 className="mb-5 font-display text-sm font-bold tracking-[0.14em] text-pine uppercase after:mt-3 after:block after:h-0.5 after:w-8 after:bg-red">
      {text}
    </h2>
  );
  const recent = posts.filter((p) => p.slug !== current).slice(0, 3);
  const counted = categories
    .map((c) => ({
      ...c,
      count: posts.filter((p) => p.categories.includes(c.slug)).length,
    }))
    .filter((c) => c.count > 0);

  return (
    <aside
      aria-label="Blog sidebar"
      className="flex flex-col gap-8 lg:sticky lg:top-28"
    >
      <nav aria-label="Categories" className={box}>
        {heading("All categories")}
        <ul className="flex flex-col">
          {counted.map((c) => (
            <li key={c.slug} className="border-b border-line last:border-0">
              <Link
                href={`/news?category=${c.slug}`}
                className="group/cat flex items-center justify-between gap-3 py-2.5 text-muted transition-colors hover:text-red-strong"
              >
                <span className="flex items-center gap-2 transition-transform duration-300 group-hover/cat:translate-x-1">
                  <ArrowRight
                    aria-hidden="true"
                    className="size-3.5 text-red"
                  />
                  {c.title}
                </span>
                <span className="text-xs font-semibold text-muted">
                  ({c.count})
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {recent.length > 0 && (
        <section aria-labelledby="recent-posts" className={box}>
          <div id="recent-posts">{heading("Recent posts")}</div>
          <ul className="flex flex-col gap-5">
            {recent.map((p) => (
              <li key={p.slug}>
                <Link
                  href={`/news/${p.slug}`}
                  className="group/recent flex items-start gap-4"
                >
                  <span className="w-20 shrink-0 overflow-hidden">
                    <MediaImage
                      media={{ ...p.mainImage, aspect: "1/1" }}
                      sizes="5rem"
                      imgClassName="transition-transform duration-500 group-hover/recent:scale-110"
                    />
                  </span>
                  <span className="flex flex-col gap-1">
                    <time
                      dateTime={p.publishedAt}
                      className="text-xs font-semibold text-red-strong"
                    >
                      {formatDate(p.publishedAt)}
                    </time>
                    <span className="line-clamp-3 text-sm leading-snug font-bold text-pine transition-colors group-hover/recent:text-red-strong">
                      {p.title}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section
        aria-labelledby="helping-hand"
        className="relative isolate overflow-hidden p-8 text-white"
      >
        {promoImage && (
          <MediaImage
            media={{ ...promoImage, alt: "" }}
            fill
            sizes="22rem"
            className="-z-20"
          />
        )}
        <span className="absolute inset-0 -z-10 bg-pine/85" />
        <h2
          id="helping-hand"
          className="font-display text-2xl leading-tight font-extrabold text-white"
        >
          Give them a helping hand
        </h2>
        <p className="mt-2 text-white/85">Become a Hope Giver!</p>
        <Button href="/donate" variant="donate" size="sm" className="mt-6">
          Donate today
        </Button>
      </section>

      {(contact.phone || contact.email) && (
        <section
          aria-label="Contact us"
          className="flex flex-col items-center gap-3 bg-red-strong p-8 text-center text-white"
        >
          <span
            aria-hidden="true"
            className="mb-2 grid size-12 place-items-center rounded-full bg-amber text-ink"
          >
            <Phone className="size-5" />
          </span>
          {contact.phone && (
            <a
              href={`tel:${contact.phone.replace(/[^\d+]/g, "")}`}
              className="font-display text-lg font-bold hover:underline"
            >
              {contact.phone}
            </a>
          )}
          {contact.email && (
            <a
              href={`mailto:${contact.email}`}
              className="flex items-center gap-2 text-sm text-white underline-offset-4 hover:underline"
            >
              <Mail aria-hidden="true" className="size-4" />
              {contact.email}
            </a>
          )}
          <Button
            href="/contact"
            variant="outline-light"
            size="sm"
            className="mt-3"
          >
            Contact us
          </Button>
        </section>
      )}
    </aside>
  );
}
