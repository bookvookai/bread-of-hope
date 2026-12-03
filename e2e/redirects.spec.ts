import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "@playwright/test";

/**
 * Every URL from the old WordPress sitemap (docs/audit/sitemap-urls.txt) must
 * resolve in ONE hop: 301/302 to a new page, 410 Gone, or (for pages that keep
 * their path) a 308 that only drops the trailing slash. Targets must not
 * redirect again (no chains).
 */
const sitemapPaths = readFileSync(
  join(process.cwd(), "docs/audit/sitemap-urls.txt"),
  "utf8",
)
  .split("\n")
  .map((line) => line.trim().split(/\s+/)[0])
  .filter(
    (url): url is string =>
      !!url && url.startsWith("https://breadhopelife.org"),
  )
  .map((url) => new URL(url).pathname);

// Crawled URLs that aren't in the sitemap (Events Calendar, GiveWP iframe forms).
const extraPaths = [
  "/events/",
  "/event/breakfastandabook/",
  "/event/innovatex/",
  "/event/techxcitenigeria/",
  "/event/hopetour2024/",
  "/event/techxcitedayton/",
  "/give/support-all-our-programs/?giveDonationFormInIframe=1",
  "/give/summer?giveDonationFormInIframe=1",
  "/wp-login.php",
  "/wp-admin/",
  "/feed/",
];

/** Spot checks of important mappings (REBUILD-PLAN §4.3). */
const expected: Record<string, string | 410> = {
  "/initiatives-and-programs-2/": "/programs",
  "/case/hopetour/": "/programs/hope-tour",
  "/case/off-the-street/": "/programs/off-the-street-back-to-school",
  "/volunteers/": "/get-involved/volunteer",
  "/volunteerss/": "/get-involved/volunteer",
  "/testimonials/": "/impact",
  "/all-donations/": "/give",
  "/donations-2/": "/give",
  "/donations/feedachild-2/": "/campaigns/feed-a-child",
  "/donations/summer/": "/campaigns/summer-fundraising-campaign",
  "/donations/category/missions/": "/give",
  "/give/support-all-our-programs/?giveDonationFormInIframe=1":
    "/campaigns/support-all-our-programs",
  "/donor-dashboard-page/": "/donor",
  "/donation-failed-3/": "/donate/cancelled",
  "/event/hopetour2024/": "/events/hope-tour-2024",
  "/blog/": "/news",
  "/tag/ohio/": "/news",
  "/off-the-streets-back-to-school-transforming-lives-in-nigeria-with-bread-of-hope/":
    "/news/off-the-streets-back-to-school-transforming-lives-in-nigeria",
  "/about/": "/about",
  "/gva_template/new-footer-layout/": 410,
  "/sample-page/": 410,
  "/cart/": 410,
  "/wp-login.php": 410,
};

const all = [...new Set([...sitemapPaths, ...extraPaths])];

test.describe("legacy WordPress URLs", () => {
  test("sitemap was parsed", () => {
    expect(sitemapPaths.length).toBeGreaterThanOrEqual(99); // 99 page URLs in the WordPress sitemap
  });

  for (const path of all) {
    test(`${path} resolves in one hop`, async ({ request }) => {
      const res = await request.get(path, { maxRedirects: 0 });
      const status = res.status();

      if (path === "/") {
        expect(status).toBe(200);
        return;
      }

      expect([301, 302, 308, 410], `${path} → ${status}`).toContain(status);

      if (status === 410) {
        if (path in expected) expect(expected[path]).toBe(410);
        return;
      }

      const location = new URL(res.headers()["location"]!, "http://x").pathname;
      if (path in expected) expect(location).toBe(expected[path]);
      if (status === 308)
        expect(location, "308 only strips the trailing slash").toBe(
          path.replace(/\/+$/, ""),
        );
      expect(location.endsWith("/") && location !== "/").toBe(false);
      expect(location, "no legacy WordPress params").not.toContain(
        "giveDonationFormInIframe",
      );

      // No chains: the target must not redirect or be gone.
      const next = await request.get(location, { maxRedirects: 0 });
      expect(
        [301, 302, 308, 410],
        `${path} → ${location} → ${next.status()} (chain)`,
      ).not.toContain(next.status());
    });
  }

  test("utm parameters survive a legacy redirect", async ({ request }) => {
    const res = await request.get(
      "/all-donations/?utm_source=newsletter&utm_campaign=dec",
      { maxRedirects: 0 },
    );
    expect(res.status()).toBe(301);
    expect(res.headers()["location"]).toContain("utm_source=newsletter");
    expect(res.headers()["location"]).toContain("utm_campaign=dec");
  });

  test("410 page is branded and noindex", async ({ request }) => {
    const res = await request.get("/sample-page/", { maxRedirects: 0 });
    expect(res.status()).toBe(410);
    expect(res.headers()["x-robots-tag"]).toBe("noindex");
    expect(await res.text()).toContain("no longer available");
  });

  test("new URLs are not caught by legacy rules", async ({ request }) => {
    for (const path of [
      "/give",
      "/events",
      "/news",
      "/privacy",
      "/terms",
      "/donation-policy",
    ]) {
      const res = await request.get(path, { maxRedirects: 0 });
      expect([301, 302, 308, 410], path).not.toContain(res.status());
    }
  });
});
