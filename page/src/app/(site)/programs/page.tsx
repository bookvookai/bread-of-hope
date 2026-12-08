import type { Metadata } from "next";
import { ProgrammeTile } from "@/components/cards/programme-tile";
import { PageHero } from "@/components/layout/page-hero";
import { Section } from "@/components/layout/section";
import { Tagline } from "@/components/layout/tagline";
import { PageTransition } from "@/components/motion/page-transition";
import { Reveal } from "@/components/motion/reveal";
import { FilterableGrid } from "@/components/sections/filterable-grid";
import { MissionBand } from "@/components/sections/mission-band";
import { PartnerStrip } from "@/components/sections/partner-strip";
import { getPartners } from "@/lib/content/people";
import {
  getProgrammeCategories,
  getProgrammes,
} from "@/lib/content/programmes";
import { getPage } from "@/lib/content/site";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("programs");
  return {
    title: page.seo.title,
    description: page.seo.description,
    alternates: { canonical: "/programs" },
  };
}

/**
 * Programs, after the original "Initiatives and Programs" page: banner,
 * "Explore Our Programs" with category tabs over the programme cards, the
 * mission band, and the red "served 18,000+ children" band with partners.
 */
export default async function ProgramsPage() {
  const [page, programmes, categories, partners] = await Promise.all([
    getPage("programs"),
    getProgrammes(),
    getProgrammeCategories(),
    getPartners(),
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
        <Section aria-labelledby="programs-title" space="lg">
          <Reveal className="mb-8 flex flex-col items-center text-center">
            {page.intro.eyebrow && <Tagline>{page.intro.eyebrow}</Tagline>}
            <h2
              id="programs-title"
              className="mt-3 text-[clamp(2rem,1.5rem+2vw,3rem)] leading-tight font-extrabold text-pine"
            >
              {page.intro.heading}
            </h2>
          </Reveal>
          <FilterableGrid
            variant="tabs"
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
                <ProgrammeTile
                  programme={p}
                  categoryLabels={p.categories.map(label)}
                />
              ),
            }))}
            gridClassName="gap-7"
            emptyText="No programs in this area yet."
          />
        </Section>
        <MissionBand content={page.mission} />
        <PartnerStrip
          tone="red"
          partners={partners}
          heading={page.reach.heading}
          label="Our partners"
        />
      </main>
    </PageTransition>
  );
}
