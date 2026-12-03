/**
 * Event date helpers. Event `start`/`end` are local wall-clock times
 * ("2024-06-01T12:00" or a bare date for all-day) in the event's own
 * `timezone`, so a Lagos event shows Lagos time to everyone.
 */
import type { Event } from "@/content/schema";

type EventTimes = Pick<Event, "start" | "end" | "allDay" | "timezone">;

const isDateOnly = (value: string) => value.length === 10;

/** Offset (ms) of `timezone` from UTC at a given instant, via Intl (no clock reads). */
function tzOffset(instant: number, timezone: string) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    hourCycle: "h23",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
  }).formatToParts(instant);
  const get = (type: string) =>
    Number(parts.find((p) => p.type === type)?.value);
  const asUtc = Date.UTC(
    get("year"),
    get("month") - 1,
    get("day"),
    get("hour"),
    get("minute"),
    get("second"),
  );
  return asUtc - instant;
}

/**
 * Parse a local wall-clock string in `timezone` to an absolute instant.
 * (Avoids libraries whose constructors read the current time, which Cache
 * Components forbids during prerendering.)
 */
export function toInstant(
  local: string,
  timezone: string,
  endOfDay = false,
): Date {
  const [datePart, timePart] = local.split("T");
  const [y, m, d] = datePart!.split("-").map(Number);
  const [hh, mm] = timePart
    ? timePart.split(":").map(Number)
    : endOfDay
      ? [23, 59]
      : [0, 0];
  const wall = Date.UTC(
    y!,
    m! - 1,
    d!,
    hh!,
    mm!,
    endOfDay && !timePart ? 59 : 0,
  );
  // Two passes settle DST transitions.
  let instant = wall - tzOffset(wall, timezone);
  instant = wall - tzOffset(instant, timezone);
  return new Date(instant);
}

export const eventStart = (e: EventTimes) => toInstant(e.start, e.timezone);
/** All-day / date-only events last until the end of their final day. */
export const eventEnd = (e: EventTimes) =>
  toInstant(e.end, e.timezone, e.allDay || isDateOnly(e.end));

/** Upcoming = hasn't finished yet (ongoing multi-day events count as upcoming). */
export function isUpcoming(e: EventTimes, now: Date) {
  return eventEnd(e).getTime() >= now.getTime();
}

const dateFmt = (opts: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-US", { ...opts, timeZone: "UTC" });

/** Format the local date part without timezone drift. */
function localDate(local: string, opts: Intl.DateTimeFormatOptions) {
  const [y, m, d] = local.slice(0, 10).split("-").map(Number);
  return dateFmt(opts).format(new Date(Date.UTC(y!, m! - 1, d!)));
}

function localTime(local: string) {
  const time = local.split("T")[1];
  if (!time) return null;
  const [h, m] = time.split(":").map(Number);
  const suffix = h! >= 12 ? "pm" : "am";
  const hour = h! % 12 || 12;
  return m
    ? `${hour}:${String(m).padStart(2, "0")} ${suffix}`
    : `${hour} ${suffix}`;
}

/** Short timezone label for the event's start, e.g. "EDT", "WAT". */
export function tzLabel(e: EventTimes) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: e.timezone,
    timeZoneName: "short",
  }).formatToParts(eventStart(e));
  const name = parts.find((p) => p.type === "timeZoneName")?.value ?? "";
  // Intl gives "GMT+1" for Lagos; West Africa Time is clearer.
  return e.timezone === "Africa/Lagos" ? "WAT" : name;
}

/**
 * Human date range, e.g.
 *   "Saturday, June 1, 2024 · 12 pm – 1 pm EDT"
 *   "September 20 – October 3, 2024"
 */
export function formatEventRange(e: EventTimes) {
  const sameDay = e.start.slice(0, 10) === e.end.slice(0, 10);
  const sameYear = e.start.slice(0, 4) === e.end.slice(0, 4);
  if (sameDay) {
    const day = localDate(e.start, {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    });
    const from = localTime(e.start);
    const to = localTime(e.end);
    if (e.allDay || !from) return `${day} · All day`;
    return `${day} · ${from}${to && to !== from ? ` – ${to}` : ""} ${tzLabel(e)}`;
  }
  const start = localDate(e.start, {
    month: "long",
    day: "numeric",
    ...(sameYear ? {} : { year: "numeric" }),
  });
  const end = localDate(e.end, {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
  return `${start} – ${end}`;
}

export function venueLine(e: Pick<Event, "venue">) {
  const { name, city, region, country } = e.venue;
  return [name, city, region, country].filter(Boolean).join(", ");
}

/** Google Maps search link for the venue (no API key needed). */
export function mapsLink(e: Pick<Event, "venue">) {
  const { name, address, city, region, country } = e.venue;
  const q = [name, address, city, region, country].filter(Boolean).join(", ");
  return q
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`
    : null;
}
