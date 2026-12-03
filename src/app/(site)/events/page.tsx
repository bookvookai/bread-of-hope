import { CalendarPlus } from "lucide-react";
import type { Metadata } from "next";
import { EventCard } from "@/components/cards/event-card";
import { PageHero } from "@/components/layout/page-hero";
import { Section } from "@/components/layout/section";
import { SectionHeading } from "@/components/layout/section-heading";
import { PageTransition } from "@/components/motion/page-transition";
import { Stagger, StaggerItem } from "@/components/motion/stagger";
import { CtaBand } from "@/components/sections/cta-band";
import { Button } from "@/components/ui/button";
import { getEventsByTime } from "@/lib/content/events";
import { getPage } from "@/lib/content/site";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("events");
  return {
    title: page.seo.title,
    description: page.seo.description,
    alternates: { canonical: "/events" },
  };
}

export default async function EventsPage() {
  const [page, { upcoming, past }] = await Promise.all([
    getPage("events"),
    getEventsByTime(),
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

        <Section>
          <SectionHeading
            eyebrow={page.upcoming.eyebrow}
            title={page.upcoming.heading}
            intro={page.upcoming.body}
          />
          {upcoming.length ? (
            <Stagger as="ul" className="grid gap-4 lg:grid-cols-2">
              {upcoming.map((e) => (
                <StaggerItem as="li" key={e.slug}>
                  <EventCard event={e} />
                </StaggerItem>
              ))}
            </Stagger>
          ) : (
            <div className="flex flex-col items-start gap-5 rounded-card bg-mist p-8 sm:flex-row sm:items-center sm:p-10">
              <span className="grid size-16 shrink-0 place-items-center rounded-2xl bg-red-strong text-white">
                <CalendarPlus aria-hidden="true" className="size-8" />
              </span>
              <div className="flex flex-1 flex-col gap-2">
                <h3 className="font-display text-xl font-extrabold">
                  {page.empty.heading}
                </h3>
                <p className="text-muted">{page.empty.body}</p>
              </div>
              <Button href="#newsletter" variant="dark">
                Get updates
              </Button>
            </div>
          )}
        </Section>

        {past.length > 0 && (
          <Section tone="mist">
            <SectionHeading
              eyebrow={page.past.eyebrow}
              title={page.past.heading}
              intro={page.past.body}
            />
            <Stagger as="ul" className="grid gap-4 lg:grid-cols-2">
              {past.map((e) => (
                <StaggerItem as="li" key={e.slug}>
                  <EventCard event={e} past />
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
