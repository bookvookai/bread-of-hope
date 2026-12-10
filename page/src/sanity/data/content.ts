import "server-only";
import * as s from "@/content/schema";
import { fetchSanity } from "../lib/live";
import { CAMPAIGNS_QUERY } from "../queries";
import { loadDoc, loadDocs } from "./generic";
import { toCampaigns, youtubeIdFrom } from "./map";

/**
 * Sanity → the site's content types, checked against the zod schemas in
 * src/content/schema.ts. Sanity is the only source of website content.
 */

export async function loadCampaigns(tags: string[]) {
  return toCampaigns(await fetchSanity({ query: CAMPAIGNS_QUERY, tags }));
}

/** A fixed page edited in the Studio (`homePage`, `aboutPage`, …). */
export async function loadPage<K extends keyof s.Pages>(
  name: K,
  tags: string[],
) {
  return loadDoc(`${name}Page`, s.pages.shape[name], tags) as Promise<
    s.Pages[K]
  >;
}

export const loadDonationPages = (tags: string[]) =>
  loadDoc("donationPages", s.donationPages, tags);

export const loadSiteSettings = (tags: string[]) =>
  loadDoc("siteSettings", s.siteSettings, tags);

export const loadImpactStats = (tags: string[]) =>
  loadDoc("impactStats", s.impactStats, tags);

export const loadLegalPages = (tags: string[]) =>
  loadDocs("legalPage", s.legalPage, tags);

/** Documents without a web address are keyed by their id. */
const byId = (d: Record<string, unknown>) => ({ ...d, slug: d._id });

export const loadGalleryAlbums = (tags: string[]) =>
  loadDocs("galleryAlbum", s.galleryAlbum, tags, (a) => {
    const [cover, ...rest] = (a.photos as unknown[] | undefined) ?? [];
    return { ...byId(a), coverImage: cover, images: rest };
  });

export const loadFocusAreas = (tags: string[]) =>
  loadDocs("focusArea", s.focusArea, tags, byId);

export const loadPartners = (tags: string[]) =>
  loadDocs("partner", s.partner, tags, byId);

/** Published in the Studio = approved to show. */
export const loadTestimonials = (tags: string[]) =>
  loadDocs("testimonial", s.testimonial, tags, (t) => ({
    ...t,
    id: t._id,
    approved: true,
  }));

export const loadProgrammes = (tags: string[]) =>
  loadDocs("programme", s.programme, tags, (p) => ({
    ...p,
    video: youtubeIdFrom(p.video as string | undefined),
  }));

export const loadProgrammeCategories = (tags: string[]) =>
  loadDocs("programmeCategory", s.programmeCategory, tags);

export const loadPosts = (tags: string[]) => loadDocs("post", s.post, tags);

export const loadPostCategories = (tags: string[]) =>
  loadDocs("postCategory", s.postCategory, tags);

/** The Studio keeps date and time apart; the site wants "2025-07-12T10:00". */
const at = (date: unknown, time: unknown, allDay: unknown) =>
  typeof date === "string"
    ? !allDay && typeof time === "string" && time
      ? `${date}T${time}`
      : date
    : undefined;

export const loadEvents = (tags: string[]) =>
  loadDocs("event", s.event, tags, (e) => ({
    ...e,
    start: at(e.startDate, e.startTime, e.allDay),
    end: at(e.endDate, e.endTime, e.allDay),
  }));

export const loadPeople = (tags: string[]) =>
  loadDocs("person", s.person, tags);

export const loadJobs = (tags: string[]) => loadDocs("job", s.job, tags);
