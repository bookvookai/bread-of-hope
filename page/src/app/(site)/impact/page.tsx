import { ArrowUpRight, Download, Quote } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/layout/page-hero";
import { Section } from "@/components/layout/section";
import { SectionHeading } from "@/components/layout/section-heading";
import { MediaImage } from "@/components/media/media-image";
import { PageTransition } from "@/components/motion/page-transition";
import { Reveal } from "@/components/motion/reveal";
import { Stagger, StaggerItem } from "@/components/motion/stagger";
import { CtaBand } from "@/components/sections/cta-band";
import { Milestones } from "@/components/sections/milestones";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { getImpactStats, getPage } from "@/lib/content/site";
import { getTestimonials } from "@/lib/content/stories";
import { initials } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("impact");
  return {
    title: page.seo.title,
    description: page.seo.description,
    alternates: { canonical: "/impact" },
  };
}

export default async function ImpactPage() {
  const [page, stats, testimonials] = await Promise.all([
    getPage("impact"),
    getImpactStats("impact"),
    getTestimonials({ featuredOn: "impact" }),
  ]);
  const leadership = testimonials.filter((t) => t.context === "leadership");
  const featured = testimonials.find((t) => t.context === "beneficiary");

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
            { label: "About", href: "/about" },
            { label: "Impact" },
          ]}
        />

        {/* Intro + a child's voice */}
        <Section>
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <SectionHeading
              eyebrow={page.intro.eyebrow}
              title={page.intro.heading}
              intro={page.intro.body}
              className="mb-0 md:mb-0"
            />
            {featured && (
              <Reveal
                as="article"
                className="relative overflow-hidden rounded-card bg-amber p-8 text-ink sm:p-10"
              >
                <Quote
                  aria-hidden="true"
                  className="absolute -top-2 -right-2 size-32 text-white/40"
                  strokeWidth={1}
                />
                <blockquote className="relative pr-10 font-display text-h3 font-extrabold sm:pr-16">
                  “{featured.quote}”
                </blockquote>
                <p className="relative mt-6 font-semibold">
                  {featured.name}
                  {featured.descriptor && (
                    <span className="font-normal">, {featured.descriptor}</span>
                  )}
                </p>
              </Reveal>
            )}
          </div>
        </Section>

        {/* The original counter circles, as on Home */}
        <Milestones
          tone="mist"
          stats={stats}
          eyebrow={page.stats.eyebrow}
          heading={page.stats.heading}
          intro={page.stats.body}
        />

        {/* Four ways to bring hope */}
        <Section>
          <SectionHeading title={page.actions.heading} />
          <Stagger as="ul" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {page.actions.tiles.map((tile, i) => (
              <StaggerItem as="li" key={tile.title}>
                <Link
                  href={tile.href}
                  className={
                    "group flex h-full min-h-56 flex-col justify-between gap-8 rounded-card p-7 transition-[box-shadow,translate] duration-300 ease-out-expo hover:-translate-y-1 hover:shadow-lift " +
                    (i % 2 === 0 ? "bg-pine text-white" : "bg-mist text-ink")
                  }
                >
                  <span className="flex items-start justify-between">
                    <span
                      className={
                        "grid size-14 place-items-center rounded-2xl " +
                        (i % 2 === 0
                          ? "bg-white/10 text-amber"
                          : "bg-red-soft text-red-strong")
                      }
                    >
                      <Icon name={tile.icon} className="size-7" />
                    </span>
                    <ArrowUpRight
                      aria-hidden="true"
                      className="size-6 transition-transform duration-300 group-hover:rotate-45"
                    />
                  </span>
                  <span>
                    <span className="block font-display text-2xl font-extrabold">
                      {tile.title}
                    </span>
                    <span
                      className={
                        "mt-1 block text-sm font-semibold tracking-wide uppercase " +
                        (i % 2 === 0 ? "text-amber" : "text-teal-strong")
                      }
                    >
                      {tile.subtitle}
                    </span>
                  </span>
                </Link>
              </StaggerItem>
            ))}
          </Stagger>
        </Section>

        {/* Impact report: shown only once a PDF exists */}
        {page.report.file && (
          <Section tone="mist">
            <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
              <MediaImage
                media={page.report.cover}
                className="rounded-card shadow-lift"
                sizes="(min-width: 1024px) 50vw, 100vw"
              />
              <div className="flex flex-col items-start gap-5">
                <SectionHeading
                  eyebrow={
                    page.report.year ? `${page.report.year} report` : undefined
                  }
                  title={page.report.heading}
                  intro={page.report.body}
                  className="mb-2 md:mb-2"
                />
                <Button href={page.report.file} variant="primary" size="lg">
                  <Download aria-hidden="true" className="size-5" />
                  Download the report (PDF)
                </Button>
              </div>
            </div>
          </Section>
        )}

        {/* Leadership voices */}
        {leadership.length > 0 && (
          <Section tone={page.report.file ? "white" : "mist"}>
            <SectionHeading
              eyebrow={page.leadership.eyebrow}
              title={page.leadership.heading}
            />
            <Stagger className="grid gap-5 lg:grid-cols-3">
              {leadership.map((t) => (
                <StaggerItem
                  as="article"
                  key={t.id}
                  className="flex h-full flex-col gap-6 rounded-card bg-white p-8 shadow-card"
                >
                  <Quote
                    aria-hidden="true"
                    className="size-8 text-red"
                    strokeWidth={1.5}
                  />
                  <blockquote className="flex-1 font-display text-lg leading-relaxed font-medium text-ink">
                    <p>“{t.quote}”</p>
                  </blockquote>
                  <footer className="flex items-center gap-3">
                    <span
                      aria-hidden="true"
                      className="grid size-11 place-items-center rounded-pill bg-teal-soft font-display text-sm font-bold text-teal-deep"
                    >
                      {initials(t.name)}
                    </span>
                    <span>
                      <span className="block font-display font-bold text-ink">
                        {t.name}
                      </span>
                      {t.descriptor && (
                        <span className="text-sm text-muted">
                          {t.descriptor}
                        </span>
                      )}
                    </span>
                  </footer>
                </StaggerItem>
              ))}
            </Stagger>
          </Section>
        )}

        <CtaBand cta={page.cta} />
      </main>
    </PageTransition>
  );
}
