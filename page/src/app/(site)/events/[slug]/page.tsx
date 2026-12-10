import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CalendarPlus,
  ExternalLink,
  Globe,
  MapPin,
  Tag,
  UserRound,
} from "lucide-react";
import type { Metadata } from "next";
import { ContentImage } from "@/components/media/content-image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/layout/page-hero";
import { Section } from "@/components/layout/section";
import { MediaImage } from "@/components/media/media-image";
import { PageTransition } from "@/components/motion/page-transition";
import { Reveal } from "@/components/motion/reveal";
import { CtaBand } from "@/components/sections/cta-band";
import { Button } from "@/components/ui/button";
import { RichText } from "@/components/ui/rich-text";
import { ShareLinks } from "@/components/ui/share-links";
import { sourceOf } from "@/lib/media-source";
import { getEvent, getEvents, getEventsByTime } from "@/lib/content/events";
import { getProgramme } from "@/lib/content/programmes";
import { getPage } from "@/lib/content/site";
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

/**
 * Event page, after the original single event: "All events", the "has
 * passed" note, when, the description and Add to calendar beside the full
 * flyer; then the details bar (when, website, category) and previous / next
 * event links.
 *
 * Built on: the flyer shown whole (never cropped), where with a map link,
 * organiser and programme in the details bar, share links, and the violet
 * closing band.
 */
export default async function EventPage({
  params,
}: PageProps<"/events/[slug]">) {
  const event = await getEvent((await params).slug);
  if (!event) notFound();

  const [{ upcoming }, all, page, programme] = await Promise.all([
    getEventsByTime(),
    getEvents(),
    getPage("events"),
    event.relatedProgramme ? getProgramme(event.relatedProgramme) : null,
  ]);
  const isPast = !upcoming.some((e) => e.slug === event.slug);
  const map = mapsLink(event);
  const venue = venueLine(event);
  const link = event.registrationUrl ?? event.externalUrl;
  const when = formatEventRange(event);

  // Previous / next by date, as on the original.
  const byDate = [...all].sort((a, b) => a.start.localeCompare(b.start));
  const at = byDate.findIndex((e) => e.slug === event.slug);
  const prev = at > 0 ? byDate[at - 1] : undefined;
  const next = at < byDate.length - 1 ? byDate[at + 1] : undefined;

  const flyer = sourceOf(event.image);
  // Skip the summary when the description already opens with it.
  const bodyText = event.body
    .flatMap((b) => b.children.map((c) => c.text))
    .join(" ");
  const showSummary = !bodyText.includes(event.summary.slice(0, 24));

  const details = [
    { icon: CalendarDays, label: "When", value: when },
    venue && {
      icon: MapPin,
      label: "Where",
      value: venue,
      href: map,
      linkText: "Open in Google Maps",
    },
    { icon: Tag, label: "Category", value: event.category },
    { icon: UserRound, label: "Organizer", value: event.organizer },
    link && {
      icon: Globe,
      label: event.registrationUrl ? "Registration" : "Website",
      value: link.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, ""),
      href: link,
    },
  ].filter((d) => !!d);

  return (
    <PageTransition>
      <main>
        <PageHero
          title={event.title}
          image={event.image}
          breadcrumb={[
            { label: "Home", href: "/" },
            { label: "Events", href: "/events" },
            { label: event.title },
          ]}
        />

        <Section space="md">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-start lg:gap-16">
            <Reveal className="flex flex-col gap-6">
              <Link
                href="/events"
                className="group/back flex w-fit items-center gap-2 text-sm font-semibold text-pine hover:text-red-strong"
              >
                <ArrowLeft
                  aria-hidden="true"
                  className="size-4 transition-transform group-hover/back:-translate-x-1"
                />
                All events
              </Link>
              {isPast && (
                <p className="w-fit bg-mist px-4 py-2 text-sm font-semibold text-muted">
                  This event has passed.
                </p>
              )}
              <p className="flex items-start gap-2 font-display text-lg font-bold text-pine">
                <CalendarDays
                  aria-hidden="true"
                  className="mt-1 size-5 shrink-0 text-red"
                />
                {when}
              </p>
              {showSummary && (
                <p className="text-lg text-body">{event.summary}</p>
              )}
              <RichText value={event.body} className="text-muted" />
              <div className="flex flex-wrap gap-3 pt-2">
                {!isPast && (
                  <Button
                    href={`/events/${event.slug}/ics`}
                    variant="outline"
                    prefetch={false}
                    className="border-red-strong text-red-strong hover:border-red-strong hover:bg-red-strong"
                  >
                    <CalendarPlus aria-hidden="true" className="size-4" />
                    Add to calendar
                  </Button>
                )}
                {!isPast && link && (
                  <Button href={link} variant="donate">
                    {event.registrationUrl ? "Register" : "Event website"}
                    <ExternalLink aria-hidden="true" className="size-4" />
                    <span className="sr-only">(opens in a new tab)</span>
                  </Button>
                )}
              </div>
            </Reveal>

            <Reveal delay={0.1} className="lg:sticky lg:top-28">
              {flyer ? (
                <ContentImage
                  src={flyer.src}
                  alt={event.image.alt}
                  width={flyer.width}
                  height={flyer.height}
                  sizes="(min-width: 1024px) 36rem, 100vw"
                  className="h-auto w-full shadow-lift"
                  priority
                />
              ) : (
                <MediaImage media={{ ...event.image, aspect: "4/5" }} />
              )}
            </Reveal>
          </div>

          {/* Details bar */}
          <Reveal className="mt-14 bg-white p-6 shadow-card md:p-8">
            <dl className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {details.map((d) => (
                <div key={d.label} className="min-w-0">
                  <dt className="flex items-center gap-2 text-sm text-muted">
                    <d.icon
                      aria-hidden="true"
                      className="size-5 shrink-0 text-red"
                    />
                    {d.label}
                  </dt>
                  <dd className="pl-7 font-semibold break-words text-pine">
                    {"href" in d && d.href && !("linkText" in d) ? (
                      <a
                        href={d.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline-offset-4 hover:text-red-strong hover:underline"
                      >
                        {d.value}
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    ) : (
                      d.value
                    )}
                    {"linkText" in d && d.href && (
                      <a
                        href={d.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 flex items-center gap-1 text-sm text-teal-strong underline-offset-4 hover:underline"
                      >
                        {d.linkText}
                        <ExternalLink aria-hidden="true" className="size-3.5" />
                        <span className="sr-only">(opens in a new tab)</span>
                      </a>
                    )}
                  </dd>
                </div>
              ))}
              {programme && (
                <div>
                  <dt className="flex items-center gap-2 text-sm text-muted">
                    <ArrowRight
                      aria-hidden="true"
                      className="size-5 shrink-0 text-red"
                    />
                    Program
                  </dt>
                  <dd className="pl-7">
                    <Link
                      href={`/programs/${programme.slug}`}
                      className="font-semibold text-pine underline-offset-4 hover:text-red-strong hover:underline"
                    >
                      {programme.title}
                    </Link>
                  </dd>
                </div>
              )}
            </dl>
          </Reveal>

          <ShareLinks
            path={`/events/${event.slug}`}
            title={event.title}
            className="mt-10"
          />

          {/* Previous / next event */}
          {(prev || next) && (
            <nav
              aria-label="More events"
              className="mt-10 grid gap-4 border-t border-line pt-8 sm:grid-cols-2"
            >
              {prev ? (
                <Link
                  href={`/events/${prev.slug}`}
                  className="group/prev flex items-center gap-3 text-pine"
                >
                  <ArrowLeft
                    aria-hidden="true"
                    className="size-5 shrink-0 text-red transition-transform group-hover/prev:-translate-x-1"
                  />
                  <span>
                    <span className="block text-sm text-muted">
                      Previous event
                    </span>
                    <span className="font-display font-bold group-hover/prev:text-red-strong">
                      {prev.title}
                    </span>
                  </span>
                </Link>
              ) : (
                <span />
              )}
              {next && (
                <Link
                  href={`/events/${next.slug}`}
                  className="group/next flex items-center justify-end gap-3 text-right text-pine"
                >
                  <span>
                    <span className="block text-sm text-muted">Next event</span>
                    <span className="font-display font-bold group-hover/next:text-red-strong">
                      {next.title}
                    </span>
                  </span>
                  <ArrowRight
                    aria-hidden="true"
                    className="size-5 shrink-0 text-red transition-transform group-hover/next:translate-x-1"
                  />
                </Link>
              )}
            </nav>
          )}
        </Section>

        <CtaBand cta={page.cta} tone="violet" />
      </main>
    </PageTransition>
  );
}
