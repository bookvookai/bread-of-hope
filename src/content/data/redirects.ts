import type { z } from "zod";
import type { redirect } from "../schema";

/**
 * Legacy WordPress URLs → new site (REBUILD-PLAN §4.3).
 *
 * - `from` is matched case-insensitively, without a trailing slash.
 * - A trailing `/*` matches anything *below* that path (not the path itself);
 *   a trailing `*` after other characters is a plain prefix match.
 * - `gone: true` answers 410 Gone (page intentionally removed; search engines
 *   drop it faster than a 404).
 * - Campaign, event and news-post redirects are generated from those
 *   documents' `legacySlug` / `legacyPath` fields (see src/lib/redirects.ts),
 *   so they stay in sync with the content.
 *
 * Phase 8 moves these into Sanity `redirect` documents.
 */
export const redirects: z.input<typeof redirect>[] = [
  // --- New-site section roots without their own page -------------------
  { from: "/get-involved", to: "/get-involved/volunteer", permanent: false },
  { from: "/about/team", to: "/about#team", permanent: false },

  // --- Pages that moved ---------------------------------------------------
  { from: "/initiatives-and-programs-2", to: "/programs" },
  { from: "/case", to: "/programs" },
  { from: "/category-portfolio", to: "/programs" },
  { from: "/category-portfolio/*", to: "/programs" },
  { from: "/case/hopetour", to: "/programs/hope-tour" },
  { from: "/case/hopefull", to: "/programs/hopefull" },
  { from: "/case/techxcite", to: "/programs/techxcite" },
  { from: "/case/innovatex", to: "/programs/innovatex" },
  { from: "/case/childrenoftheslum", to: "/programs/children-of-the-slum" },
  {
    from: "/case/off-the-street",
    to: "/programs/off-the-street-back-to-school",
  },
  { from: "/case/hope-meal-initiative", to: "/programs/hope-meal-initiative" },
  { from: "/case/hopeforlearning", to: "/programs/hope-for-learning" },
  {
    from: "/case/hope-medical-intervention",
    to: "/programs/hope-medical-intervention",
  },

  { from: "/volunteers", to: "/get-involved/volunteer" },
  { from: "/volunteerss", to: "/get-involved/volunteer" },
  { from: "/testimonials", to: "/impact" },
  { from: "/our-partner", to: "/get-involved/partner" },

  // Give / donations
  { from: "/all-donations", to: "/give" },
  { from: "/donations-2", to: "/give" },
  { from: "/donations-grid", to: "/give" },
  { from: "/donations", to: "/give" },
  { from: "/donations/category/*", to: "/give" },
  { from: "/give/*", to: "/give" }, // GiveWP iframe endpoints (campaign-specific ones are generated)
  { from: "/donor-dashboard", to: "/donor" },
  { from: "/donor-dashboard-page", to: "/donor" },
  { from: "/donation-history-page", to: "/donor" },
  { from: "/donation-confirmation", to: "/donate/thank-you" },
  { from: "/donation-confirmation-2", to: "/donate/thank-you" },
  { from: "/donation-success-page", to: "/donate/thank-you" },
  { from: "/donation-failed", to: "/donate/cancelled" },
  { from: "/donation-failed-2", to: "/donate/cancelled" },
  { from: "/donation-failed-3", to: "/donate/cancelled" },
  { from: "/failed-donation-page", to: "/donate/cancelled" },

  // Events
  { from: "/events-page", to: "/events" },
  { from: "/events/category/*", to: "/events" },
  { from: "/events/list", to: "/events" },
  { from: "/events/month", to: "/events" },
  { from: "/events/today", to: "/events" },
  { from: "/event", to: "/events" },

  // News
  { from: "/blog", to: "/news" },
  { from: "/author/*", to: "/news" },
  { from: "/category/*", to: "/news" },
  { from: "/tag/*", to: "/news" },

  // Contact duplicates
  { from: "/contact-2", to: "/contact" },

  // TODO(client): "Taste of Hope" was an empty page. Temporary redirect until we know what it is.
  { from: "/taste-of-hope", to: "/events", permanent: false },

  // --- Removed: theme demo, shop leftovers, WordPress internals (410) ------
  { from: "/our-awards", to: "", gone: true },
  { from: "/sample-page", to: "", gone: true },
  { from: "/sample-2", to: "", gone: true },
  // TODO(client): if a merch shop is wanted (§10 Q9), point /shop at it instead.
  { from: "/shop", to: "", gone: true },
  { from: "/cart", to: "", gone: true },
  { from: "/cart-2", to: "", gone: true },
  { from: "/checkout", to: "", gone: true },
  { from: "/checkout-2", to: "", gone: true },
  { from: "/my-account", to: "", gone: true },
  { from: "/my-account-2", to: "", gone: true },
  { from: "/gva_template/*", to: "", gone: true },
  { from: "/wp-admin", to: "", gone: true },
  { from: "/wp-admin/*", to: "", gone: true },
  { from: "/wp-login.php", to: "", gone: true },
  { from: "/wp-json/*", to: "", gone: true },
  { from: "/wp-content/*", to: "", gone: true },
  { from: "/wp-includes/*", to: "", gone: true },
  { from: "/xmlrpc.php", to: "", gone: true },
  { from: "/feed", to: "", gone: true },
  { from: "/feed/*", to: "", gone: true },
  { from: "/comments/feed", to: "", gone: true },
  { from: "/wp-sitemap.xml", to: "/sitemap.xml" },
  { from: "/wp-sitemap-*", to: "/sitemap.xml" },
];
