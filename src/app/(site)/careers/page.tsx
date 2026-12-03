import type { Metadata } from "next";
import { JobCard } from "@/components/cards/job-card";
import { PageHero } from "@/components/layout/page-hero";
import { Section } from "@/components/layout/section";
import { SectionHeading } from "@/components/layout/section-heading";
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
        <Section>
          <SectionHeading
            eyebrow={page.intro.eyebrow}
            title={page.intro.heading}
            intro={page.intro.body}
          />
          {jobs.length ? (
            <Stagger as="ul" className="grid gap-5 md:grid-cols-2">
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
        <CtaBand cta={page.cta} />
      </main>
    </PageTransition>
  );
}
