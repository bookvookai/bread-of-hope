import type { Metadata } from "next";
import { JobCard } from "@/components/cards/job-card";
import { PageHero } from "@/components/layout/page-hero";
import { Section } from "@/components/layout/section";
import { Tagline } from "@/components/layout/tagline";
import { Reveal } from "@/components/motion/reveal";
import { PageTransition } from "@/components/motion/page-transition";
import { Stagger, StaggerItem } from "@/components/motion/stagger";
import { CtaBand } from "@/components/sections/cta-band";
import { TestimonialsSection } from "@/components/sections/testimonials-section";
import { getJobs } from "@/lib/content/misc";
import { getPage } from "@/lib/content/site";
import { getTestimonials } from "@/lib/content/stories";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("careers");
  return {
    title: page.seo.title,
    description: page.seo.description,
    alternates: { canonical: "/careers" },
  };
}

export default async function CareersPage() {
  const [page, jobs, testimonials] = await Promise.all([
    getPage("careers"),
    getJobs(),
    getTestimonials({ featuredOn: "careers" }),
  ]);

  return (
    <PageTransition>
      <main>
        <PageHero
          eyebrow={page.hero.eyebrow}
          title={page.hero.title}
          intro={page.hero.intro}
          image={page.hero.image}
          breadcrumb={[{ label: "Home", href: "/" }, { label: "Careers" }]}
        />
        <Section space="lg">
          <Reveal className="mb-12 flex flex-col items-center text-center">
            {page.intro.eyebrow && <Tagline>{page.intro.eyebrow}</Tagline>}
            <h2 className="mt-3 text-[clamp(2rem,1.5rem+2vw,3rem)] leading-tight font-extrabold text-pine">
              {page.intro.heading}
            </h2>
            {page.intro.body && (
              <p className="mt-3 max-w-2xl text-muted">{page.intro.body}</p>
            )}
          </Reveal>
          {jobs.length ? (
            <Stagger
              as="ul"
              className="mx-auto grid max-w-5xl gap-7 md:grid-cols-2"
            >
              {jobs.map((job) => (
                <StaggerItem as="li" key={job.slug}>
                  <JobCard job={job} />
                </StaggerItem>
              ))}
            </Stagger>
          ) : (
            <p className="max-w-2xl rounded-card bg-mist p-8 text-lead text-muted">
              {page.noOpenings}
            </p>
          )}
        </Section>
        <TestimonialsSection
          testimonials={testimonials}
          eyebrow={page.testimonials.eyebrow}
          heading={page.testimonials.heading}
          body={page.testimonials.body}
        />
        <CtaBand cta={page.cta} tone="violet" />
      </main>
    </PageTransition>
  );
}
