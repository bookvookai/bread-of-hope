import type { Metadata } from "next";
import { Container } from "@/components/layout/container";
import { PageHero } from "@/components/layout/page-hero";
import { Tagline } from "@/components/layout/tagline";
import { PageTransition } from "@/components/motion/page-transition";
import { Reveal } from "@/components/motion/reveal";
import { AboutIntro } from "@/components/sections/about-intro";
import { CoreValues } from "@/components/sections/core-values";
import { JoinUsBand } from "@/components/sections/join-us-band";
import { PartnerStrip } from "@/components/sections/partner-strip";
import { TeamCards } from "@/components/sections/team-cards";
import { TestimonialsSection } from "@/components/sections/testimonials-section";
import { getPartners, getPeople } from "@/lib/content/people";
import { getImpactStats, getPage } from "@/lib/content/site";
import { getTestimonials } from "@/lib/content/stories";

/** The four figures on the live About card, in its order. */
const ABOUT_FIGURES = [
  "childrenServed",
  "countries",
  "childrenBackToSchool",
  "mealsServed",
];

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("about");
  return {
    title: page.seo.title,
    description: page.seo.description,
    alternates: { canonical: "/about" },
  };
}

/**
 * About, rebuilt on the live page's structure: teal banner → collage + mission
 * → story video → partner logos → "Join us" band with the figures card →
 * team → core values → testimonials.
 */
export default async function AboutPage() {
  const [page, stats, people, partners, testimonials] = await Promise.all([
    getPage("about"),
    getImpactStats("about"),
    getPeople(),
    getPartners(),
    getTestimonials({ featuredOn: "about" }),
  ]);
  const figures = ABOUT_FIGURES.map((key) =>
    stats.find((s) => s.key === key),
  ).filter((s) => s !== undefined);

  return (
    <PageTransition>
      <main>
        <PageHero
          title={page.hero.title}
          intro={page.hero.intro}
          image={page.hero.image}
          breadcrumb={[{ label: "Home", href: "/" }, { label: "About" }]}
        />

        <AboutIntro page={page} />

        <PartnerStrip partners={partners} label={page.partnersLabel} />

        <JoinUsBand cta={page.cta} stats={figures} image={page.video.poster} />

        {/* Team (the "Team" menu item links here) */}
        <section
          id="team"
          aria-labelledby="team-title"
          className="scroll-mt-24 bg-white pt-20 pb-24 md:pt-24 md:pb-28"
        >
          <Container>
            <div className="mb-12 flex flex-col items-center text-center">
              <Reveal>
                <Tagline>{page.team.eyebrow}</Tagline>
              </Reveal>
              <Reveal delay={0.05}>
                <h2
                  id="team-title"
                  className="mt-3 text-section font-extrabold tracking-tight text-pine"
                >
                  {page.team.heading}
                </h2>
              </Reveal>
              {page.team.body && (
                <Reveal delay={0.1}>
                  <p className="mt-4 max-w-2xl text-[1.0625rem] text-muted">
                    {page.team.body}
                  </p>
                </Reveal>
              )}
            </div>
            <TeamCards people={people} />
          </Container>
        </section>

        <CoreValues values={page.values} />

        <TestimonialsSection
          testimonials={testimonials}
          eyebrow={page.testimonials.eyebrow}
          heading={page.testimonials.heading}
          body={page.testimonials.body}
        />
      </main>
    </PageTransition>
  );
}
