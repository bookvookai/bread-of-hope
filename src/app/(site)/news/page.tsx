import type { Metadata } from "next";
import { PostCard } from "@/components/cards/post-card";
import { PageHero } from "@/components/layout/page-hero";
import { Section } from "@/components/layout/section";
import { SectionHeading } from "@/components/layout/section-heading";
import { PageTransition } from "@/components/motion/page-transition";
import { CtaBand } from "@/components/sections/cta-band";
import { FilterableGrid } from "@/components/sections/filterable-grid";
import { getPage } from "@/lib/content/site";
import { getPostCategories, getPosts } from "@/lib/content/stories";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("news");
  return {
    title: page.seo.title,
    description: page.seo.description,
    alternates: { canonical: "/news" },
  };
}

export default async function NewsPage() {
  const [page, posts, categories] = await Promise.all([
    getPage("news"),
    getPosts(),
    getPostCategories(),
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
          breadcrumb={[{ label: "Home", href: "/" }, { label: "News" }]}
        />
        <Section>
          <SectionHeading
            eyebrow={page.intro.eyebrow}
            title={page.intro.heading}
            intro={page.intro.body}
          />
          <FilterableGrid
            basePath="/news"
            label="Filter news by topic"
            options={categories.map((c) => ({
              value: c.slug,
              label: c.title,
              count: posts.filter((p) => p.categories.includes(c.slug)).length,
            }))}
            items={posts.map((p) => ({
              id: p.slug,
              tags: p.categories,
              node: (
                <PostCard
                  post={p}
                  categoryLabel={label(p.categories[0] ?? "")}
                />
              ),
            }))}
            emptyText={page.empty}
            pageSize={9}
            gridClassName="gap-x-8 gap-y-12"
          />
        </Section>
        <CtaBand cta={page.cta} />
      </main>
    </PageTransition>
  );
}
