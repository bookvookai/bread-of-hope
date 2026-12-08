import { CalendarDays, Clock, Folder, User } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/layout/page-hero";
import { Section } from "@/components/layout/section";
import { MediaImage } from "@/components/media/media-image";
import { PageTransition } from "@/components/motion/page-transition";
import { CtaBand } from "@/components/sections/cta-band";
import { NewsSidebar } from "@/components/sections/news-sidebar";
import { RichText } from "@/components/ui/rich-text";
import { ShareLinks } from "@/components/ui/share-links";
import { mediaSources } from "@/content/media-sources";
import { getProgramme } from "@/lib/content/programmes";
import { getPage, getSiteSettings } from "@/lib/content/site";
import { getPost, getPostCategories, getPosts } from "@/lib/content/stories";
import { formatDate } from "@/lib/utils";

export async function generateStaticParams() {
  const posts = await getPosts();
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/news/[slug]">): Promise<Metadata> {
  const post = await getPost((await params).slug);
  if (!post) return {};
  return {
    title: post.seo?.title ?? post.title,
    description: post.seo?.description ?? post.excerpt.slice(0, 160),
    alternates: { canonical: `/news/${post.slug}` },
    openGraph: { type: "article", publishedTime: post.publishedAt },
  };
}

/**
 * Article, after the original blog post: banner, the post (photo, author /
 * category meta, body with its headed sections and boxed quote, tags and
 * share icons, author box) beside the blog sidebar, then the violet band.
 *
 * Built on: the title in the banner (the original's banner was empty),
 * date and reading time, related programmes, share links that work, and no
 * login-only comment form.
 */
export default async function ArticlePage({
  params,
}: PageProps<"/news/[slug]">) {
  const post = await getPost((await params).slug);
  if (!post) notFound();

  const [categories, posts, page, settings, programmes] = await Promise.all([
    getPostCategories(),
    getPosts(),
    getPage("news"),
    getSiteSettings(),
    Promise.all(post.relatedProgrammes.map((s) => getProgramme(s))),
  ]);
  const label = (slug: string) =>
    categories.find((c) => c.slug === slug)?.title ?? slug;
  const path = `/news/${post.slug}`;
  const words = post.body
    .flatMap((b) => b.children.map((c) => c.text))
    .join(" ")
    .split(/\s+/).length;
  const minutes = Math.max(1, Math.round(words / 220));
  const logo = mediaSources["site.logo.light"];
  const primary = post.categories[0];

  return (
    <PageTransition>
      <main>
        <PageHero
          title={post.title}
          image={post.mainImage}
          breadcrumb={[
            { label: "Home", href: "/" },
            { label: "Blog", href: "/news" },
            ...(primary
              ? [{ label: label(primary), href: `/news?category=${primary}` }]
              : []),
          ]}
        />

        <Section space="md">
          <div className="grid gap-14 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-10 xl:gap-14">
            <article className="min-w-0">
              <MediaImage
                media={{ ...post.mainImage, aspect: "16/9" }}
                preload
                sizes="(min-width: 1024px) 48rem, 100vw"
              />
              <ul className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted">
                <li className="flex items-center gap-1.5">
                  <User aria-hidden="true" className="size-4 text-red" />
                  Bread of Hope
                </li>
                {primary && (
                  <li className="flex items-center gap-1.5">
                    <Folder aria-hidden="true" className="size-4 text-red" />
                    <Link
                      href={`/news?category=${primary}`}
                      className="hover:text-red-strong"
                    >
                      {label(primary)}
                    </Link>
                  </li>
                )}
                <li className="flex items-center gap-1.5">
                  <CalendarDays
                    aria-hidden="true"
                    className="size-4 text-red"
                  />
                  <time dateTime={post.publishedAt}>
                    {formatDate(post.publishedAt)}
                  </time>
                </li>
                <li className="flex items-center gap-1.5">
                  <Clock aria-hidden="true" className="size-4 text-red" />
                  {minutes} min read
                </li>
              </ul>
              <p className="mt-6 text-[clamp(1.125rem,1rem+0.4vw,1.3125rem)] leading-relaxed font-medium text-pine">
                {post.excerpt}
              </p>
              <RichText value={post.body} className="mt-8" />

              {programmes.some(Boolean) && (
                <aside className="mt-10 bg-mist p-6">
                  <p className="mb-3 font-display font-bold text-pine">
                    Related programs
                  </p>
                  <ul className="flex flex-wrap gap-2">
                    {programmes.map(
                      (p) =>
                        p && (
                          <li key={p.slug}>
                            <Link
                              href={`/programs/${p.slug}`}
                              className="inline-flex h-10 items-center bg-white px-4 text-sm font-semibold text-pine transition-colors hover:bg-red-strong hover:text-white"
                            >
                              {p.title}
                            </Link>
                          </li>
                        ),
                    )}
                  </ul>
                </aside>
              )}

              {/* Tags + share */}
              <div className="mt-10 flex flex-col gap-6 border-t border-line pt-8 md:flex-row md:items-center md:justify-between">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="mr-1 font-display font-bold text-pine">
                    Tags:
                  </span>
                  {post.categories.map((c) => (
                    <Link
                      key={c}
                      href={`/news?category=${c}`}
                      className="bg-mist px-3 py-1.5 text-xs font-bold tracking-wider text-pine uppercase transition-colors hover:bg-red-strong hover:text-white"
                    >
                      {label(c)}
                    </Link>
                  ))}
                </div>
                <ShareLinks path={path} title={post.title} />
              </div>

              {/* Author box */}
              <div className="mt-10 flex flex-col gap-6 bg-mist p-8 sm:flex-row sm:items-center">
                <span className="grid size-24 shrink-0 place-items-center bg-white p-3">
                  {logo ? (
                    <Image
                      src={logo.src}
                      alt=""
                      width={logo.width}
                      height={logo.height}
                      className="h-auto w-full"
                    />
                  ) : null}
                </span>
                <div>
                  <p className="text-sm text-muted">Written by</p>
                  <p className="font-display text-xl font-extrabold text-pine">
                    Bread of Hope
                  </p>
                  <p className="mt-2 text-muted">
                    Feeding the body, soul, and spirit of children in Nigeria,
                    across Africa and at home in Ohio.{" "}
                    <Link
                      href="/about"
                      className="font-semibold text-red-strong underline-offset-4 hover:underline"
                    >
                      About us
                    </Link>
                  </p>
                </div>
              </div>
            </article>

            <NewsSidebar
              tone="mist"
              current={post.slug}
              posts={posts}
              categories={categories}
              promoImage={page.hero.image}
              contact={{
                phone: settings.contact.phones[0]?.number,
                email: settings.contact.emails[0]?.address,
              }}
            />
          </div>
        </Section>
        <CtaBand cta={page.cta} tone="violet" />
      </main>
    </PageTransition>
  );
}
