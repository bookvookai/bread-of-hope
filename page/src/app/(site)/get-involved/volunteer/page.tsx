import { CheckCircle2 } from "lucide-react";
import type { Metadata } from "next";
import { PageHero } from "@/components/layout/page-hero";
import { Section } from "@/components/layout/section";
import { SectionHeading } from "@/components/layout/section-heading";
import { MediaImage } from "@/components/media/media-image";
import { PageTransition } from "@/components/motion/page-transition";
import { Reveal } from "@/components/motion/reveal";
import { FormPlaceholder } from "@/components/sections/form-placeholder";
import { StatsBand } from "@/components/sections/stats-band";
import { TeamGrid } from "@/components/sections/team-grid";
import { TestimonialsSection } from "@/components/sections/testimonials-section";
import { Button } from "@/components/ui/button";
import { VideoModal } from "@/components/ui/video-modal";
import { getPeople } from "@/lib/content/people";
import { getImpactStats, getPage, getSiteSettings } from "@/lib/content/site";
import { getTestimonials } from "@/lib/content/stories";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("volunteer");
  return {
    title: page.seo.title,
    description: page.seo.description,
    alternates: { canonical: "/get-involved/volunteer" },
  };
}

export default async function VolunteerPage() {
  const [page, settings, stats, people, testimonials] = await Promise.all([
    getPage("volunteer"),
    getSiteSettings(),
    getImpactStats("volunteer"),
    getPeople(),
    getTestimonials({ featuredOn: "volunteer" }),
  ]);
  const volunteers = people.filter((p) =>
    p.groups.some((g) => g === "volunteer" || g === "coordinator"),
  );
  const volunteerEmail =
    settings.contact.emails.find((e) => e.address.startsWith("volunteer"))
      ?.address ?? settings.contact.emails[0]!.address;

  return (
    <PageTransition>
      <main>
        <PageHero
          eyebrow={page.hero.eyebrow}
          title={page.hero.title}
          intro={page.hero.intro}
          image={page.hero.image}
          breadcrumb={[
            { label: "Home", href: "/" },
            { label: "Get involved" },
            { label: "Volunteer" },
          ]}
          actions={
            <Button href="#apply" variant="donate">
              Apply to volunteer
            </Button>
          }
        />

        <Section>
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <Reveal direction="right">
              <MediaImage
                media={page.join.image}
                className="rounded-card"
                sizes="(min-width: 1024px) 50vw, 100vw"
              />
            </Reveal>
            <div className="flex flex-col gap-6">
              <SectionHeading
                eyebrow={page.join.eyebrow}
                title={page.join.heading}
                intro={page.join.body}
                className="mb-0 md:mb-0"
              />
              <ul className="grid gap-3 sm:grid-cols-2">
                {page.join.points.map((point) => (
                  <li
                    key={point}
                    className="flex gap-3 rounded-2xl bg-mist p-4 font-medium text-ink"
                  >
                    <CheckCircle2
                      aria-hidden="true"
                      className="size-5 shrink-0 text-teal-strong"
                    />
                    {point}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Section>

        {stats.length > 0 && (
          <StatsBand
            stats={stats}
            eyebrow={page.intro.eyebrow}
            heading={page.intro.heading}
            body={page.intro.body}
          />
        )}

        <Section tone="mist">
          <SectionHeading
            eyebrow={page.team.eyebrow}
            title={page.team.heading}
            intro={page.team.body}
          />
          <TeamGrid people={volunteers} />
          {page.video && (
            <div className="mt-16">
              <VideoModal
                youtubeId={page.video.youtubeId}
                title={page.video.title}
                poster={page.video.poster}
                label="Watch video"
              />
            </div>
          )}
        </Section>

        <TestimonialsSection
          testimonials={testimonials}
          eyebrow={page.testimonials.eyebrow}
          heading={page.testimonials.heading}
          body={page.testimonials.body}
        />

        <Section tone="mist" id="apply" className="scroll-mt-24">
          <div className="grid gap-10 lg:grid-cols-2 lg:items-start">
            <SectionHeading
              eyebrow={page.form.eyebrow}
              title={page.form.heading}
              intro={page.form.body}
            />
            <FormPlaceholder
              purpose="volunteer application"
              email={volunteerEmail}
              subject="Volunteer application"
            />
          </div>
        </Section>
      </main>
    </PageTransition>
  );
}
