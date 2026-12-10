/**
 * Screenshot every comparable page on the original site and on the new one,
 * side by side, for the page-by-page design audit (see docs/ROUTE-MAP.md).
 *
 *   node scripts/screenshot-compare.mjs                 # all pages, both sites
 *   node scripts/screenshot-compare.mjs about programs  # only pages whose name matches
 *   SITE=local node scripts/screenshot-compare.mjs about  # one site only (original|local)
 *
 * Output (git-ignored):
 *   screenshots/original/<page>.png       full page
 *   screenshots/original/<page>/NN.png    viewport-sized slices, top to bottom
 *   screenshots/local/...                 same for http://localhost:3000
 *
 * Viewport 1536×864 = the client's laptop at 125% scaling, browser at 100%.
 */
import { mkdir, rm } from "node:fs/promises";
import { chromium } from "@playwright/test";

const ORIGINAL = "https://breadhopelife.org";
const LOCAL = process.env.LOCAL_URL ?? "http://localhost:3000";
const VIEWPORT = { width: 1536, height: 864 };

/** [name, new path, original path] */
const PAGES = [
  ["01-home", "/", "/"],
  ["02-about", "/about", "/about/"],
  ["03-programs", "/programs", "/initiatives-and-programs-2/"],
  ["04-program-hope-tour", "/programs/hope-tour", "/case/hopetour/"],
  [
    "05-program-off-the-street",
    "/programs/off-the-street-back-to-school",
    "/case/off-the-street/",
  ],
  ["06-program-hopefull", "/programs/hopefull", "/case/hopefull/"],
  ["07-program-techxcite", "/programs/techxcite", "/case/techxcite/"],
  [
    "08-program-children-of-the-slum",
    "/programs/children-of-the-slum",
    "/case/childrenoftheslum/",
  ],
  ["09-program-innovatex", "/programs/innovatex", "/case/innovatex/"],
  [
    "10-program-hope-meal",
    "/programs/hope-meal-initiative",
    "/case/hope-meal-initiative/",
  ],
  [
    "11-program-hope-for-learning",
    "/programs/hope-for-learning",
    "/case/hopeforlearning/",
  ],
  [
    "12-program-hope-medical",
    "/programs/hope-medical-intervention",
    "/case/hope-medical-intervention/",
  ],
  ["13-news", "/news", "/blog/"],
  [
    "14-news-off-the-streets",
    "/news/off-the-streets-back-to-school-transforming-lives-in-nigeria",
    "/off-the-streets-back-to-school-transforming-lives-in-nigeria-with-bread-of-hope/",
  ],
  [
    "15-news-breakfast-and-a-book",
    "/news/breakfast-and-a-book-summer-with-greene-county-library",
    "/breakfast-and-a-book-a-summer-of-learning-and-nourishment-with-greene-county-library/",
  ],
  [
    "16-news-vital-link",
    "/news/vital-link-between-healthy-meals-education-and-school-retention-in-africa",
    "/vital-link-between-healthy-meals-education-and-school-retention-in-af/",
  ],
  [
    "17-news-techxcite",
    "/news/techxcite-igniting-innovation-and-opportunity-for-the-next-generation",
    "/techxcite-igniting-innovation-and-opportunity-for-the-next-generation/",
  ],
  ["18-events", "/events", "/events-page/"],
  [
    "19-event-breakfast-and-a-book",
    "/events/breakfast-and-a-book-2024",
    "/event/breakfastandabook/",
  ],
  ["20-event-innovatex", "/events/innovatex-2024", "/event/innovatex/"],
  [
    "21-event-techxcite-nigeria",
    "/events/techxcite-nigeria-2024",
    "/event/techxcitenigeria/",
  ],
  ["22-event-hope-tour", "/events/hope-tour-2024", "/event/hopetour2024/"],
  [
    "23-event-techxcite-dayton",
    "/events/techxcite-dayton-2024",
    "/event/techxcitedayton/",
  ],
  ["24-gallery", "/gallery", "/gallery/"],
  ["25-careers", "/careers", "/careers/"],
  ["26-contact", "/contact", "/contact/"],
  ["27-impact", "/impact", "/impact/"],
  ["28-volunteer", "/get-involved/volunteer", "/volunteers/"],
  ["29-partner", "/get-involved/partner", "/our-partner/"],
  // Phase 6: the Give hub and campaign pages
  ["30-give", "/give", "/all-donations/"],
  ["31-give-donations-2", "/give", "/donations-2/"],
  ["32-give-grid", "/give", "/donations-grid/"],
  [
    "33-campaign-support-all",
    "/campaigns/support-all-our-programs",
    "/donations/support-all-our-programs/",
  ],
  [
    "34-campaign-feed-a-child",
    "/campaigns/feed-a-child",
    "/donations/feedachild-2/",
  ],
  [
    "35-campaign-off-the-street",
    "/campaigns/off-the-street-back-to-school",
    "/donations/off-the-streets-back-to-school/",
  ],
  [
    "36-campaign-hopefull",
    "/campaigns/help-us-build-the-hopefull-app",
    "/donations/help-us-build-the-hopefull-app-2/",
  ],
  [
    "37-campaign-hope-tour",
    "/campaigns/hope-tour-2025",
    "/donations/hope-tour2025/",
  ],
];

const filters = process.argv.slice(2);
const pages = filters.length
  ? PAGES.filter(([name]) => filters.some((f) => name.includes(f)))
  : PAGES;
const sites = [
  ["original", ORIGINAL, 2],
  ["local", LOCAL, 1],
].filter(([s]) => !process.env.SITE || process.env.SITE === s);

/** Scroll the whole page slowly so lazy images and scroll animations fire. */
async function settle(page) {
  await page.evaluate(async () => {
    const step = window.innerHeight * 0.6;
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 250));
    }
    window.scrollTo(0, document.documentElement.scrollHeight);
    await new Promise((r) => setTimeout(r, 600));
    window.scrollTo(0, 0);
  });
  await page
    .waitForLoadState("networkidle", { timeout: 15_000 })
    .catch(() => {});
  await page.waitForTimeout(1200);
}

const browser = await chromium.launch();
for (const [site, base, pathIndex] of sites) {
  const context = await browser.newContext({ viewport: VIEWPORT });
  const page = await context.newPage();
  for (const entry of pages) {
    const [name] = entry;
    const url = base + entry[pathIndex];
    const dir = `screenshots/${site}/${name}`;
    try {
      // dev pages compile on first hit and the original's home is slow to
      // fire `load`, so only require the DOM and give `load` a grace period.
      await page.goto(url, { waitUntil: "domcontentloaded", timeout: 120_000 });
      await page.waitForLoadState("load", { timeout: 45_000 }).catch(() => {});
      await settle(page);
      await rm(dir, { recursive: true, force: true });
      await mkdir(dir, { recursive: true });
      await page.screenshot({ path: `${dir}.png`, fullPage: true });
      // Viewport slices, as a visitor scrolls (header and floating bits included).
      const height = await page.evaluate(
        () => document.documentElement.scrollHeight,
      );
      let n = 1;
      for (let y = 0; y < height; y += VIEWPORT.height) {
        await page.evaluate((top) => window.scrollTo(0, top), y);
        await page.waitForTimeout(700);
        await page.screenshot({
          path: `${dir}/${String(n++).padStart(2, "0")}.png`,
        });
      }
      console.log(`${site} ${name}: ${n - 1} slices (${height}px)`);
    } catch (error) {
      console.log(`${site} ${name}: FAILED ${error.message.split("\n")[0]}`);
    }
  }
  await context.close();
}
await browser.close();
