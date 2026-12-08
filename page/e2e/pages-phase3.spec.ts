import { expect, test } from "@playwright/test";
import { gotoReady, offscreenText, seriousViolations } from "./helpers";

const pages = [
  { path: "/programs", h1: "Initiatives and Programs" },
  { path: "/programs/hope-tour", h1: "Hope Tour" },
  { path: "/programs/innovatex", h1: "InnovateX" }, // sparse content must still render cleanly
  { path: "/programs/hope-meal-initiative", h1: "Hope Meal Initiative" }, // unlisted but has a page
  { path: "/news", h1: "Stories from the field" },
  {
    path: "/news/techxcite-igniting-innovation-and-opportunity-for-the-next-generation",
    h1: /TechXcite/,
  },
  { path: "/events", h1: "Join us at an event" },
  { path: "/events/hope-tour-2024", h1: /Hope Tour/ },
];

test.describe("Phase 3 pages", () => {
  for (const p of pages) {
    test(`${p.path} renders, has metadata and passes axe`, async ({ page }) => {
      test.setTimeout(90_000);
      const res = await gotoReady(page, p.path);
      expect(res?.status()).toBe(200);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(p.h1);
      expect(
        (await page.locator('meta[name="description"]').getAttribute("content"))
          ?.length ?? 0,
      ).toBeGreaterThan(40);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        "href",
        new RegExp(`${p.path}$`),
      );
      await expect(page.locator("body")).not.toContainText(
        /lorem ipsum|example\.com|live preview/i,
      );
      expect(await seriousViolations(page)).toEqual([]);
    });
  }

  for (const path of [
    "/programs/not-real",
    "/news/not-real",
    "/events/not-real",
  ]) {
    test(`${path} is a real 404`, async ({ request }) => {
      const res = await request.get(path, { maxRedirects: 0 });
      expect(res.status()).toBe(404);
    });
  }

  test("programs: category filter updates the grid and URL", async ({
    page,
  }) => {
    await gotoReady(page, "/programs");
    // The URL-aware grid replaces the static fallback after hydration; wait for it.
    await page.locator("[data-filter-ready]").waitFor();
    const filters = page.getByRole("navigation", {
      name: "Filter programs by focus area",
    });
    const cards = page.locator("main article h3");
    const all = await cards.count();
    expect(all).toBe(9);
    await filters.getByRole("link", { name: /^Missions/ }).click();
    await expect(page).toHaveURL(/\?category=missions$/, { timeout: 20_000 });
    await expect(cards).toHaveCount(1);
    await expect(cards.first()).toHaveText("Hope Tour");
    await expect(
      filters.getByRole("link", { name: /^Missions/ }),
    ).toHaveAttribute("aria-current", "true");
    await filters.getByRole("link", { name: /^All/ }).click();
    await expect(cards).toHaveCount(all);
  });

  test("programs: filter deep link works on load", async ({ page }) => {
    await gotoReady(page, "/programs?category=food");
    await page.locator("[data-filter-ready]").waitFor();
    await expect(page.locator("main article h3")).toHaveText([
      "HopeFull",
      "Hope Meal Initiative",
    ]);
  });

  test("programme page: info card, open campaigns and more programs", async ({
    page,
  }) => {
    await gotoReady(page, "/programs/hope-tour");
    await expect(page.getByText("Over 6000 children impacted")).toBeVisible();
    await expect(
      page.getByRole("region", {
        name: "Learn more about our Events and Programs",
      }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: /Visit the website/ }),
    ).toHaveAttribute("href", "https://tour.breadhopelife.org");
    // The 2025 Hope Tour campaign has closed, so it is not offered here.
    await expect(
      page.getByRole("link", { name: /Support our 2025 Hope Tour/ }),
    ).toHaveCount(0);
  });

  test("news: article has share links and related stories", async ({
    page,
  }) => {
    await gotoReady(
      page,
      "/news/off-the-streets-back-to-school-transforming-lives-in-nigeria",
    );
    await expect(
      page.getByRole("link", { name: /Share on Facebook/ }),
    ).toHaveAttribute("href", /facebook\.com\/sharer/);
    await expect(page.getByRole("button", { name: "Copy link" })).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "More stories" }),
    ).toBeVisible();
  });

  test("events: no upcoming shows the empty state; past events listed", async ({
    page,
  }) => {
    await gotoReady(page, "/events");
    await expect(
      page.getByRole("heading", { name: "New events are on the way" }),
    ).toBeVisible();
    await expect(page.getByText("Past event", { exact: true })).toHaveCount(5);
  });

  test("events: dates show in the event's own timezone", async ({ page }) => {
    await gotoReady(page, "/events/breakfast-and-a-book-2024");
    await expect(
      page.getByText("Saturday, June 1, 2024 · 12 pm – 1 pm EDT"),
    ).toBeVisible();
    await expect(page.getByText("This event has ended")).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Add to calendar" }),
    ).toHaveCount(0);
  });

  test("events: .ics download is valid and in UTC", async ({ request }) => {
    const res = await request.get("/events/breakfast-and-a-book-2024/ics");
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toContain("text/calendar");
    const body = await res.text();
    expect(body).toContain("BEGIN:VEVENT");
    expect(body).toContain("DTSTART:20240601T160000Z"); // 12:00 EDT
    expect(body).toContain("DTEND:20240601T170000Z");
    expect((await request.get("/events/not-real/ics")).status()).toBe(404);
  });

  test("nothing runs off the screen on phones", async ({ page, isMobile }) => {
    test.skip(!isMobile, "mobile only");
    test.setTimeout(90_000);
    for (const { path } of pages) {
      await gotoReady(page, path);
      expect(
        await offscreenText(page),
        `${path} has content past the screen edge`,
      ).toEqual([]);
    }
  });
});
