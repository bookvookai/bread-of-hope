import { defineQuery } from "next-sanity";

/**
 * The campaign query, typed by TypeGen (run from ../studio), which writes
 * `src/sanity/types.ts`. Campaigns have their own query because the
 * donation scripts and webhook read them uncached too (../data/fresh.ts).
 * Every other page and list goes through the generic loader
 * (../data/generic.ts).
 *
 * Image projections are written out in full rather than spliced from a
 * shared string, because TypeGen can only type queries it can read as
 * literals. Results are checked against the zod schemas in
 * src/content/schema.ts before the site uses them.
 */

/** Every campaign the website may show (drafts in the Studio are never published here). */
export const CAMPAIGNS_QUERY = defineQuery(`
  *[_type == "campaign" && defined(slug.current)] | order(order asc, _createdAt asc){
    "slug": slug.current,
    title,
    status,
    "programme": programme->slug.current,
    categories,
    accent,
    summary,
    body,
    heroImage{
      alt, slot, aspect, kind,
      "image": asset{
        crop, hotspot,
        "asset": asset->{ _id, metadata{ lqip, dimensions{ width, height } } }
      }
    },
    gallery[]{
      alt, slot, aspect, kind,
      "image": asset{
        crop, hotspot,
        "asset": asset->{ _id, metadata{ lqip, dimensions{ width, height } } }
      }
    },
    goalAmount,
    startDate,
    endDate,
    suggestedAmounts,
    minAmount,
    maxAmount,
    presetAmount,
    allowRecurring,
    offlineRaisedAdjustment,
    showProgress,
    showDonorWall,
    bridgepayEmbed,
    bridgepayMatchStyle,
    featured,
    seo{ title, description }
  }
`);
