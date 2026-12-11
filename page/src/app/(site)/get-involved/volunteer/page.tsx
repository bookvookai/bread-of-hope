import { CheckCircle2 } from "lucide-react";
import type { Metadata } from "next";
import { EnquiryForm } from "@/components/forms/enquiry-form";
import { PageHero } from "@/components/layout/page-hero";
import { Section } from "@/components/layout/section";
import { Tagline } from "@/components/layout/tagline";
import { MediaImage } from "@/components/media/media-image";
import { PageTransition } from "@/components/motion/page-transition";
import { Reveal } from "@/components/motion/reveal";
import { TeamCards } from "@/components/sections/team-cards";
import { TestimonialsSection } from "@/components/sections/testimonials-section";
import { Button } from "@/components/ui/button";
import { VideoModal } from "@/components/ui/video-modal";
import { turnstileSiteKey } from "@/lib/donations/form-props";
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
  const volunteerCount = stats.find((s) => s.key === "volunteers");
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

        {/* Our Hope Dealers: the colourful team cards, as on the original */}
        <Section space="lg" aria-labelledby="hope-dealers-title">
          <Reveal className="mb-12 flex flex-col items-center text-center">
            {page.team.eyebrow && <Tagline>{page.team.eyebrow}</Tagline>}
            <h2
              id="hope-dealers-title"
              className="mt-3 text-[clamp(2rem,1.5rem+2vw,3rem)] leading-tight font-extrabold text-pine"
            >
              {page.team.heading}
            </h2>
          </Reveal>
          <TeamCards people={volunteers} />
          <div className="mt-10 flex justify-center">
            <Button href="/about" variant="outline" arrow>
              Learn more about us
            </Button>
          </div>
        </Section>

        {/* Video beside "We believe that we can save more lives" */}
        <Section tone="mist" space="none" contained={false}>
          <div className="grid lg:grid-cols-2">
            <div className="relative lg:min-h-[28rem]">
              {page.video ? (
                <VideoModal
                  youtubeId={page.video.youtubeId}
                  title={page.video.title}
                  poster={{ ...page.video.poster, aspect: "4/3" }}
                  label="Watch video"
                  className="rounded-none lg:absolute lg:inset-0 lg:[&>*:first-child]:[aspect-ratio:auto]! lg:[&>*:first-child]:h-full"
                />
              ) : (
                <MediaImage
                  media={page.join.image}
                  fill
                  sizes="(min-width: 1024px) 50vw, 100vw"
                />
              )}
            </div>
            <Reveal className="flex flex-col justify-center gap-6 px-4 py-14 sm:px-10 lg:px-16 lg:py-20">
              {page.join.eyebrow && <Tagline>{page.join.eyebrow}</Tagline>}
              <h2 className="text-[clamp(1.75rem,1.4rem+1.4vw,2.5rem)] leading-tight font-extrabold text-pine">
                {page.join.heading}
              </h2>
              <p className="text-muted">{page.join.body}</p>
              <ul className="grid gap-3 sm:grid-cols-2">
                {page.join.points.map((point) => (
                  <li
                    key={point}
                    className="flex gap-3 bg-white p-4 font-medium text-pine"
                  >
                    <CheckCircle2
                      aria-hidden="true"
                      className="size-5 shrink-0 text-teal-strong"
                    />
                    {point}
                  </li>
                ))}
              </ul>
              {volunteerCount && (
                <p className="flex items-baseline gap-3 border-t border-line pt-6">
                  <span className="font-display text-4xl font-extrabold text-red-strong">
                    {volunteerCount.value.toLocaleString("en-US")}
                    {volunteerCount.suffix}
                  </span>
                  <span className="text-muted">{volunteerCount.label}</span>
                </p>
              )}
            </Reveal>
          </div>
        </Section>

        <TestimonialsSection
          testimonials={testimonials}
          eyebrow={page.testimonials.eyebrow}
          heading={page.testimonials.heading}
          body={page.testimonials.body}
        />

        <Section tone="violet" id="apply" className="scroll-mt-24">
          <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
            <div className="flex flex-col gap-5">
              {page.form.eyebrow && (
                <p className="font-display text-sm font-bold tracking-[0.14em] text-white uppercase">
                  {page.form.eyebrow}
                </p>
              )}
              <h2 className="text-[clamp(1.75rem,1.4rem+1.4vw,2.5rem)] leading-tight font-extrabold">
                {page.form.heading}
              </h2>
              {page.form.body && (
                <p className="text-white/90">{page.form.body}</p>
              )}
              <ul className="flex flex-col gap-3">
                {[
                  "Serve children in your community",
                  "Be a part of a great organization",
                  "Become a Hope Dealer and give back",
                ].map((t) => (
                  <li key={t} className="flex items-center gap-3 text-white">
                    <CheckCircle2
                      aria-hidden="true"
                      className="size-5 shrink-0 text-amber"
                    />
                    {t}
                  </li>
                ))}
              </ul>
            </div>
            <EnquiryForm
              kind="volunteer"
              fallbackEmail={volunteerEmail}
              turnstileSiteKey={turnstileSiteKey()}
            />
          </div>
        </Section>
      </main>
    </PageTransition>
  );
}
