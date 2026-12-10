import { revalidateTag } from "next/cache";
import type { NextRequest } from "next/server";
import { parseBody } from "next-sanity/webhook";
import { stripeConfigured } from "@/lib/donations/config";
import { getLedger } from "@/lib/donations/ledger";
import {
  deactivateCampaignLink,
  syncCampaignPaymentLinks,
} from "@/lib/donations/payment-links";
import { getStripe } from "@/lib/donations/stripe";
import { fetchCampaignsFresh } from "@/sanity/data/fresh";

/**
 * Sanity publish webhook (P8.5 + P8.9).
 *
 * 1. Expires the cache tags for what changed, so the next visitor sees it
 *    even if nobody had the page open (<SanityLive /> covers open pages).
 * 2. For a campaign: makes its Stripe donation link match it. Publishing a
 *    Live campaign creates the link; ending, unpublishing or deleting one
 *    switches it off; changing its amounts replaces it. The Studio's
 *    Donations tab shows the result.
 *
 * Set up in sanity.io/manage → API → Webhooks (see docs/DONATIONS-RUNBOOK.md):
 *   URL:        https://breadhopelife.org/api/sanity/webhook
 *   Dataset:    production
 *   Trigger on: Create, Update, Delete
 *   Filter:     !(_id in path("drafts.**")) && !(_id in path("versions.**"))
 *   Projection: {_id, _type, "slug": slug.current}
 *   Secret:     the value of SANITY_REVALIDATE_SECRET
 */
type Payload = { _id?: string; _type?: string; slug?: string | null };

/**
 * Cache tags per document type (src/lib/content/README.md). A document that
 * others point to (a programme, a person, a category) also expires the lists
 * that show its name or web address.
 */
const TAGS: Record<string, (slug?: string | null) => string[]> = {
  // The home page's donate section and programme pages name campaigns.
  campaign: (slug) => [
    "campaign",
    "programme",
    "page:home",
    ...(slug ? [`campaign:${slug}`] : []),
  ],
  programme: () => ["programme", "campaign", "gallery", "post", "event"],
  programmeCategory: () => ["programme"],
  post: () => ["post"],
  postCategory: () => ["post"],
  event: () => ["event"],
  person: () => ["person", "post", "testimonial"],
  job: () => ["job"],
  galleryAlbum: () => ["gallery"],
  focusArea: () => ["focus-area"],
  partner: () => ["partner"],
  testimonial: () => ["testimonial"],
  donationPages: () => ["page:donation"],
  legalPage: () => ["legal"],
  siteSettings: () => ["site"],
  impactStats: () => ["impact-stats"],
};

/** Fixed pages: `aboutPage` → `page:about`. */
const tagsFor = (type: string, slug?: string | null) =>
  TAGS[type]?.(slug) ??
  (type.endsWith("Page") ? [`page:${type.slice(0, -"Page".length)}`] : []);

export async function POST(request: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET;
  if (!secret)
    return new Response("SANITY_REVALIDATE_SECRET is not set.", {
      status: 500,
    });

  try {
    // Waits for the Content Lake to settle, so reads below see the change.
    const { isValidSignature, body } = await parseBody<Payload>(
      request,
      secret,
      true,
    );
    if (!isValidSignature)
      return new Response("Invalid signature.", { status: 401 });
    if (!body?._type || !body._id)
      return new Response("Missing _id/_type in the webhook projection.", {
        status: 400,
      });
    // Drafts and release versions aren't on the website.
    if (body._id.startsWith("drafts.") || body._id.startsWith("versions."))
      return Response.json({ ignored: body._id });

    const tags = tagsFor(body._type, body.slug);
    for (const tag of tags) revalidateTag(tag, { expire: 0 });

    const link =
      body._type === "campaign" && body.slug
        ? await syncLink(body.slug)
        : undefined;
    return Response.json({ revalidated: tags, link });
  } catch (error) {
    // 500 makes Sanity retry the delivery.
    console.error("[sanity webhook] failed", error);
    return new Response("Could not process the webhook.", { status: 500 });
  }
}

/** Make one campaign's Stripe link match its published state. */
async function syncLink(slug: string) {
  const ledger = getLedger();
  if (!ledger || !stripeConfigured()) return "donations not configured";
  const campaigns = await fetchCampaignsFresh();
  const campaign = campaigns?.find((c) => c.slug === slug);
  const stripe = getStripe();
  const [result] = campaign
    ? await syncCampaignPaymentLinks([campaign], stripe, ledger)
    : [await deactivateCampaignLink(slug, stripe, ledger)];
  if (result && result.action !== "unchanged" && result.action !== "skipped")
    revalidateTag(`campaign:${slug}`, { expire: 0 });
  return result;
}
