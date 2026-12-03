import { createEvent, type DateArray } from "ics";
import { getEvent, getEvents } from "@/lib/content/events";
import { eventEnd, eventStart, venueLine } from "@/lib/events";
import { siteUrl } from "@/lib/site";

export async function generateStaticParams() {
  const events = await getEvents();
  return events.map((e) => ({ slug: e.slug }));
}

const utc = (d: Date): DateArray => [
  d.getUTCFullYear(),
  d.getUTCMonth() + 1,
  d.getUTCDate(),
  d.getUTCHours(),
  d.getUTCMinutes(),
];

/** "Add to calendar": an .ics file for one event (times in UTC, so every calendar converts correctly). */
export async function GET(
  _request: Request,
  { params }: RouteContext<"/events/[slug]/ics">,
) {
  const event = await getEvent((await params).slug);
  if (!event) return new Response("Not found", { status: 404 });

  const { error, value } = createEvent({
    uid: `${event.slug}@breadhopelife.org`,
    title: event.title,
    description: `${event.summary}\n\n${siteUrl}/events/${event.slug}`,
    location: venueLine(event) || undefined,
    url: `${siteUrl}/events/${event.slug}`,
    start: utc(eventStart(event)),
    startInputType: "utc",
    startOutputType: "utc",
    end: utc(eventEnd(event)),
    endInputType: "utc",
    endOutputType: "utc",
    organizer: { name: event.organizer },
    productId: "breadhopelife/events",
  });
  if (error || !value)
    return new Response("Could not create calendar file", { status: 500 });

  return new Response(value, {
    headers: {
      "content-type": "text/calendar; charset=utf-8",
      "content-disposition": `attachment; filename="${event.slug}.ics"`,
    },
  });
}
