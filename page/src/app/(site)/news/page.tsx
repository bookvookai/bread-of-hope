import type { Metadata } from "next";
import { PostListCard } from "@/components/cards/post-list-card";
import { PageHero } from "@/components/layout/page-hero";
import { Section } from "@/components/layout/section";
import { PageTransition } from "@/components/motion/page-transition";
import { CtaBand } from "@/components/sections/cta-band";
import { FilterableGrid } from "@/components/sections/filterable-grid";
import { NewsSidebar } from "@/components/sections/news-sidebar";
import { getPage, getSiteSettings } from "@/lib/content/site";
import { getPostCategories, getPosts } from "@/lib/content/stories";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("news");
  return {
    title: page.seo.title,
    description: page.seo.description,
    alternates: { canonical: "/news" },
  };
}

/**
 * News, after the original "Blog" page: banner, a column of large post cards
 * beside the blog sidebar (categories filter the list), and the violet
 * "Let's make a difference" band.
 */
export default async function NewsPage() {
  const [page, posts, categories, settings] = await Promise.all([
    getPage("news"),
    getPosts(),
    getPostCategories(),
    getSiteSettings(),
  ]);
  const label = (slug: string) =>
    categories.find((c) => c.slug === slug)?.title;

  return (
    <PageTransition>
      <main>
        <PageHero
          eyebrow={page.hero.eyebrow}
          title={page.hero.title}
          intro={page.hero.intro}
          image={page.hero.image}
          breadcrumb={[{ label: "Home", href: "/" }, { label: "Blog" }]}
        />
        <Section tone="mist" aria-label="Articles">
          <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-10 xl:gap-14">
            <FilterableGrid
              hideFilters
              basePath="/news"
              label="Filter news by topic"
              options={categories.map((c) => ({
                value: c.slug,
                label: c.title,
                count: posts.filter((p) => p.categories.includes(c.slug))
                  .length,
              }))}
              items={posts.map((p) => ({
                id: p.slug,
                tags: p.categories,
                node: (
                  <PostListCard
                    post={p}
                    categoryLabel={label(p.categories[0] ?? "")}
                  />
                ),
              }))}
              emptyText={page.empty}
              pageSize={6}
              gridClassName="gap-12 sm:grid-cols-1 lg:grid-cols-1"
            />
            <NewsSidebar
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
