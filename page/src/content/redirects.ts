import type { z } from "zod";
import type { redirect } from "./schema";

/**
 * Legacy WordPress URLs → new site (REBUILD-PLAN §4.3).
 *
 * - `from` is matched case-insensitively, without a trailing slash.
 * - A trailing `/*` matches anything *below* that path (not the path itself);
 *   a trailing `*` after other characters is a plain prefix match.
 * - `gone: true` answers 410 Gone (page intentionally removed; search engines
 *   drop it faster than a 404).
 * - Campaign redirects are generated from `legacyCampaignSlugs` below
 *   (see src/lib/redirects.ts). Old event and news addresses are listed
 *   at the end.
 *
 * These are fixed history (the old site's addresses), not content, so they
 * stay in code rather than in the Studio.
 */
/**
 * Old WordPress campaign address (`/donations/<old>`) → campaign slug.
 * Kept here rather than on the campaign so editors never see it.
 */
export const legacyCampaignSlugs: Record<string, string> = {
  "support-all-our-programs": "support-all-our-programs",
  "feedachild-2": "feed-a-child",
  "off-the-streets-back-to-school": "off-the-street-back-to-school",
  "help-us-build-the-hopefull-app-2": "help-us-build-the-hopefull-app",
  "hope-tour2025": "hope-tour-2025",
  "breakfast-and-a-book-summer-program-2":
    "breakfast-and-a-book-summer-program",
  summer: "summer-fundraising-campaign",
};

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

  // --- Old event and news addresses ---------------------------------------
  { from: "/event/breakfastandabook", to: "/events/breakfast-and-a-book-2024" },
  { from: "/event/innovatex", to: "/events/innovatex-2024" },
  { from: "/event/techxcitenigeria", to: "/events/techxcite-nigeria-2024" },
  { from: "/event/hopetour2024", to: "/events/hope-tour-2024" },
  { from: "/event/techxcitedayton", to: "/events/techxcite-dayton-2024" },
  {
    from: "/off-the-streets-back-to-school-transforming-lives-in-nigeria-with-bread-of-hope",
    to: "/news/off-the-streets-back-to-school-transforming-lives-in-nigeria",
  },
  {
    from: "/breakfast-and-a-book-a-summer-of-learning-and-nourishment-with-greene-county-library",
    to: "/news/breakfast-and-a-book-summer-with-greene-county-library",
  },
  {
    from: "/vital-link-between-healthy-meals-education-and-school-retention-in-af",
    to: "/news/vital-link-between-healthy-meals-education-and-school-retention-in-africa",
  },
  {
    from: "/techxcite-igniting-innovation-and-opportunity-for-the-next-generation",
    to: "/news/techxcite-igniting-innovation-and-opportunity-for-the-next-generation",
  },
];
