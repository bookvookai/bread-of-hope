import type { Metadata } from "next";
import { ProgrammeCard } from "@/components/cards/programme-card";
import { PageHero } from "@/components/layout/page-hero";
import { Section } from "@/components/layout/section";
import { SectionHeading } from "@/components/layout/section-heading";
import { PageTransition } from "@/components/motion/page-transition";
import { CtaBand } from "@/components/sections/cta-band";
import { FilterableGrid } from "@/components/sections/filterable-grid";
import { StatsBand } from "@/components/sections/stats-band";
import {
  getProgrammeCategories,
  getProgrammes,
} from "@/lib/content/programmes";
import { getImpactStats, getPage } from "@/lib/content/site";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("programs");
  return {
    title: page.seo.title,
    description: page.seo.description,
    alternates: { canonical: "/programs" },
  };
}

export default async function ProgramsPage() {
  const [page, programmes, categories, stats] = await Promise.all([
    getPage("programs"),
    getProgrammes(),
    getProgrammeCategories(),
    getImpactStats("programs"),
  ]);
  const label = (slug: string) =>
    categories.find((c) => c.slug === slug)?.title ?? slug;

  return (
    <PageTransition>
      <main>
        <PageHero
          eyebrow={page.hero.eyebrow}
          title={page.hero.title}
          intro={page.hero.intro}
          image={page.hero.image}
          breadcrumb={[{ label: "Home", href: "/" }, { label: "Programs" }]}
        />
        <Section>
          <SectionHeading
            eyebrow={page.intro.eyebrow}
            title={page.intro.heading}
            intro={page.intro.body}
          />
          <FilterableGrid
            basePath="/programs"
            label="Filter programs by focus area"
            options={categories.map((c) => ({
              value: c.slug,
              label: c.title,
              count: programmes.filter((p) => p.categories.includes(c.slug))
                .length,
            }))}
            items={programmes.map((p) => ({
              id: p.slug,
              tags: p.categories,
              node: (
                <ProgrammeCard
                  programme={p}
                  categoryLabels={p.categories.map(label)}
                />
              ),
            }))}
            emptyText="No programs in this area yet."
          />
        </Section>
        <StatsBand
          stats={stats}
          eyebrow={page.stats.eyebrow}
          heading={page.stats.heading}
          body={page.stats.body}
        />
        <CtaBand cta={page.cta} />
      </main>
    </PageTransition>
  );
}
