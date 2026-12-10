import { CalendarPlus } from "lucide-react";
import type { Metadata } from "next";
import { EventTile } from "@/components/cards/event-tile";
import { PageHero } from "@/components/layout/page-hero";
import { Section } from "@/components/layout/section";
import { Tagline } from "@/components/layout/tagline";
import { PageTransition } from "@/components/motion/page-transition";
import { Reveal } from "@/components/motion/reveal";
import { Stagger, StaggerItem } from "@/components/motion/stagger";
import { CtaBand } from "@/components/sections/cta-band";
import { Button } from "@/components/ui/button";
import { getEventsByTime } from "@/lib/content/events";
import { getPage, getSiteSettings } from "@/lib/content/site";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("events");
  return {
    title: page.seo.title,
    description: page.seo.description,
    alternates: { canonical: "/events" },
  };
}

export default async function EventsPage() {
  const [page, { upcoming, past }, settings] = await Promise.all([
    getPage("events"),
    getEventsByTime(),
    getSiteSettings(),
  ]);

  return (
    <PageTransition>
      <main>
        <PageHero
          eyebrow={page.hero.eyebrow}
          title={page.hero.title}
          intro={page.hero.intro}
          image={page.hero.image}
          breadcrumb={[{ label: "Home", href: "/" }, { label: "Events" }]}
        />

        <Section space="lg">
          {/* Upcoming: the original's centred heading; a note while none are planned */}
          <Reveal className="mb-10 flex flex-col items-center text-center">
            {page.upcoming.eyebrow && (
              <Tagline>{page.upcoming.eyebrow}</Tagline>
            )}
            <h2 className="mt-3 text-[clamp(2rem,1.5rem+2vw,3rem)] leading-tight font-extrabold text-pine">
              {page.upcoming.heading}
            </h2>
          </Reveal>
          {upcoming.length ? (
            <Stagger
              as="ul"
              className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
            >
              {upcoming.map((e) => (
                <StaggerItem as="li" key={e.slug}>
                  <EventTile event={e} />
                </StaggerItem>
              ))}
            </Stagger>
          ) : (
            <div className="mx-auto flex max-w-3xl flex-col items-start gap-5 bg-mist p-8 sm:flex-row sm:items-center">
              <span className="grid size-14 shrink-0 place-items-center bg-red-strong text-white">
                <CalendarPlus aria-hidden="true" className="size-7" />
              </span>
              <div className="flex flex-1 flex-col gap-1">
                <h3 className="font-display text-lg font-extrabold text-pine">
                  {page.empty.heading}
                </h3>
                <p className="text-muted">{page.empty.body}</p>
              </div>
              {settings.newsletter.show && (
                <Button href="#newsletter" variant="dark" size="sm">
                  Get updates
                </Button>
              )}
            </div>
          )}

          {past.length > 0 && (
            <div className="mt-20 md:mt-28">
              <Reveal className="mb-10 flex flex-col items-center text-center">
                {page.past.eyebrow && <Tagline>{page.past.eyebrow}</Tagline>}
                <h2 className="mt-3 text-[clamp(2rem,1.5rem+2vw,3rem)] leading-tight font-extrabold text-pine">
                  {page.past.heading}
                </h2>
                {page.past.body && (
                  <p className="mt-3 text-muted">{page.past.body}</p>
                )}
              </Reveal>
              <Stagger
                as="ul"
                className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
              >
                {past.map((e) => (
                  <StaggerItem as="li" key={e.slug}>
                    <EventTile event={e} past />
                  </StaggerItem>
                ))}
              </Stagger>
            </div>
          )}
        </Section>

        <CtaBand cta={page.cta} tone="violet" />
      </main>
    </PageTransition>
  );
}
