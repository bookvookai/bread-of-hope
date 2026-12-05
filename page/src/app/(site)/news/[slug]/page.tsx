import { CalendarDays } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PostCard } from "@/components/cards/post-card";
import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { SectionHeading } from "@/components/layout/section-heading";
import { MediaImage } from "@/components/media/media-image";
import { PageTransition } from "@/components/motion/page-transition";
import { CtaBand } from "@/components/sections/cta-band";
import { Badge } from "@/components/ui/badge";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { RichText } from "@/components/ui/rich-text";
import { ShareLinks } from "@/components/ui/share-links";
import { getProgramme } from "@/lib/content/programmes";
import { getPage } from "@/lib/content/site";
import {
  getPost,
  getPostCategories,
  getPosts,
  getRelatedPosts,
} from "@/lib/content/stories";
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

export default async function ArticlePage({
  params,
}: PageProps<"/news/[slug]">) {
  const post = await getPost((await params).slug);
  if (!post) notFound();

  const [categories, related, page, programmes] = await Promise.all([
    getPostCategories(),
    getRelatedPosts(post.slug),
    getPage("news"),
    Promise.all(post.relatedProgrammes.map((s) => getProgramme(s))),
  ]);
  const label = (slug: string) =>
    categories.find((c) => c.slug === slug)?.title ?? slug;
  const path = `/news/${post.slug}`;

  return (
    <PageTransition>
      <main>
        <article>
          <header className="bg-mist">
            <Container
              width="prose"
              className="flex flex-col gap-6 pt-12 pb-10 md:pt-16"
            >
              <Breadcrumb
                items={[
                  { label: "Home", href: "/" },
                  { label: "News", href: "/news" },
                  { label: post.title },
                ]}
              />
              <div className="flex flex-wrap items-center gap-3 text-sm text-muted">
                {post.categories.map((c) => (
                  <Link key={c} href={`/news?category=${c}`}>
                    <Badge tone="teal">{label(c)}</Badge>
                  </Link>
                ))}
                <span className="flex items-center gap-1.5">
                  <CalendarDays
                    aria-hidden="true"
                    className="size-4 text-red"
                  />
                  <time dateTime={post.publishedAt}>
                    {formatDate(post.publishedAt)}
                  </time>
                </span>
              </div>
              <h1 className="text-h1 font-extrabold">{post.title}</h1>
              <p className="text-lead text-muted">{post.excerpt}</p>
            </Container>
          </header>
          <div className="bg-linear-to-b from-mist from-50% to-white to-50%">
            <Container width="full" className="mx-auto max-w-5xl px-4 sm:px-6">
              <MediaImage
                media={{ ...post.mainImage, aspect: "16/9" }}
                className="rounded-card"
                preload
                sizes="(min-width: 1024px) 64rem, 100vw"
              />
            </Container>
          </div>
          <Container
            width="prose"
            className="flex flex-col gap-10 py-12 md:py-16"
          >
            <RichText value={post.body} />
            {programmes.some(Boolean) && (
              <aside className="rounded-card bg-mist p-6">
                <p className="mb-3 font-display font-bold text-ink">
                  Related programs
                </p>
                <ul className="flex flex-wrap gap-2">
                  {programmes.map(
                    (p) =>
                      p && (
                        <li key={p.slug}>
                          <Link
                            href={`/programs/${p.slug}`}
                            className="inline-flex h-10 items-center rounded-pill bg-white px-4 text-sm font-semibold text-ink transition-colors hover:bg-ink hover:text-white"
                          >
                            {p.title}
                          </Link>
                        </li>
                      ),
                  )}
                </ul>
              </aside>
            )}
            <ShareLinks
              path={path}
              title={post.title}
              className="border-t border-line pt-8"
            />
          </Container>
        </article>

        {related.length > 0 && (
          <Section tone="mist">
            <SectionHeading eyebrow="Keep reading" title="More stories" />
            <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p) => (
                <PostCard
                  key={p.slug}
                  post={p}
                  categoryLabel={label(p.categories[0] ?? "")}
                />
              ))}
            </div>
          </Section>
        )}
        <CtaBand cta={page.cta} />
      </main>
    </PageTransition>
  );
}
