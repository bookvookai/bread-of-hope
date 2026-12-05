import {
  CalendarDays,
  CalendarPlus,
  ExternalLink,
  MapPin,
  Ticket,
  UserRound,
} from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProgrammeCard } from "@/components/cards/programme-card";
import { Container } from "@/components/layout/container";
import { PageHero } from "@/components/layout/page-hero";
import { MediaImage } from "@/components/media/media-image";
import { PageTransition } from "@/components/motion/page-transition";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { RichText } from "@/components/ui/rich-text";
import { ShareLinks } from "@/components/ui/share-links";
import { getEvent, getEvents, getEventsByTime } from "@/lib/content/events";
import { getCategoryLabels, getProgramme } from "@/lib/content/programmes";
import { formatEventRange, mapsLink, venueLine } from "@/lib/events";

export async function generateStaticParams() {
  const events = await getEvents();
  return events.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/events/[slug]">): Promise<Metadata> {
  const event = await getEvent((await params).slug);
  if (!event) return {};
  return {
    title: event.seo?.title ?? event.title,
    description: event.seo?.description ?? event.summary.slice(0, 160),
    alternates: { canonical: `/events/${event.slug}` },
  };
}

export default async function EventPage({
  params,
}: PageProps<"/events/[slug]">) {
  const event = await getEvent((await params).slug);
  if (!event) notFound();

  const [{ upcoming }, programme] = await Promise.all([
    getEventsByTime(),
    event.relatedProgramme ? getProgramme(event.relatedProgramme) : null,
  ]);
  const isPast = !upcoming.some((e) => e.slug === event.slug);
  const programmeLabels = programme
    ? await getCategoryLabels(programme.categories)
    : [];
  const map = mapsLink(event);
  const venue = venueLine(event);
  const link = event.registrationUrl ?? event.externalUrl;

  return (
    <PageTransition>
      <main>
        <PageHero
          eyebrow={event.category}
          title={event.title}
          intro={event.summary}
          breadcrumb={[
            { label: "Home", href: "/" },
            { label: "Events", href: "/events" },
            { label: event.title },
          ]}
          actions={
            isPast ? (
              <Badge tone="glass" size="md">
                This event has ended
              </Badge>
            ) : undefined
          }
        />
        <Container className="grid gap-12 py-14 md:py-20 lg:grid-cols-[1fr_22rem] lg:items-start">
          <div className="flex flex-col gap-10">
            <MediaImage
              media={{ ...event.image, aspect: "16/9" }}
              className="rounded-card"
              sizes="(min-width: 1024px) 60vw, 100vw"
            />
            <RichText value={event.body} className="max-w-prose" />
            <ShareLinks
              path={`/events/${event.slug}`}
              title={event.title}
              className="border-t border-line pt-8"
            />
          </div>

          <aside className="flex flex-col gap-6 rounded-card bg-mist p-7 lg:sticky lg:top-28">
            <dl className="flex flex-col gap-5">
              <div>
                <dt className="flex items-center gap-2 text-sm text-muted">
                  <CalendarDays
                    aria-hidden="true"
                    className="size-5 shrink-0 text-red"
                  />
                  When
                </dt>
                <dd className="pl-7 font-semibold text-ink">
                  {formatEventRange(event)}
                </dd>
              </div>
              {venue && (
                <div>
                  <dt className="flex items-center gap-2 text-sm text-muted">
                    <MapPin
                      aria-hidden="true"
                      className="size-5 shrink-0 text-red"
                    />
                    Where
                  </dt>
                  <dd className="pl-7 font-semibold text-ink">
                    {venue}
                    {map && (
                      <a
                        href={map}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 flex items-center gap-1 text-sm font-semibold text-teal-strong underline-offset-4 hover:underline"
                      >
                        Open in Google Maps
                        <ExternalLink aria-hidden="true" className="size-3.5" />
                        <span className="sr-only">(opens in a new tab)</span>
                      </a>
                    )}
                  </dd>
                </div>
              )}
              <div>
                <dt className="flex items-center gap-2 text-sm text-muted">
                  <UserRound
                    aria-hidden="true"
                    className="size-5 shrink-0 text-red"
                  />
                  Organizer
                </dt>
                <dd className="pl-7 font-semibold text-ink">
                  {event.organizer}
                </dd>
              </div>
            </dl>
            {!isPast && (
              <div className="flex flex-col gap-3">
                {link && (
                  <Button
                    href={link}
                    variant="primary"
                    size="lg"
                    className="w-full"
                  >
                    <Ticket aria-hidden="true" className="size-5" />
                    {event.registrationUrl ? "Register" : "Event website"}
                  </Button>
                )}
                <Button
                  href={`/events/${event.slug}/ics`}
                  variant="outline"
                  size="lg"
                  className="w-full"
                  prefetch={false}
                >
                  <CalendarPlus aria-hidden="true" className="size-5" />
                  Add to calendar
                </Button>
              </div>
            )}
            {isPast && link && (
              <a
                href={link}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-semibold text-teal-strong underline-offset-4 hover:underline"
              >
                {event.registrationUrl
                  ? "Event registration page"
                  : "Event website"}{" "}
                (opens in a new tab)
              </a>
            )}
          </aside>
        </Container>

        {programme && (
          <Container className="pb-16 md:pb-24">
            <h2 className="mb-6 font-display text-xl font-extrabold">
              Part of our program
            </h2>
            <div className="max-w-sm">
              <ProgrammeCard
                programme={programme}
                categoryLabels={programmeLabels}
              />
            </div>
          </Container>
        )}
      </main>
    </PageTransition>
  );
}
