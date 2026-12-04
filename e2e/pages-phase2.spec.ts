import AxeBuilder from "@axe-core/playwright";
import { gotoReady } from "./helpers";
import { expect, test, type Page } from "@playwright/test";

const seriousViolations = async (page: Page) => {
  // Settle scroll-reveal animations so contrast is measured on final colours.
  await page.addStyleTag({
    content:
      "[data-reveal]{opacity:1!important;translate:none!important;transform:none!important;transition:none!important}",
  });
  const r = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .exclude("[data-base-ui-focus-guard]")
    .analyze();
  return r.violations
    .filter((v) => v.impact === "serious" || v.impact === "critical")
    .map(
      (v) =>
        `${v.id}: ${v.nodes.length} × ${v.help} → ${v.nodes[0]?.target.join(" ")}`,
    );
};

const pages = [
  {
    path: "/contact",
    h1: "We would love to hear from you",
    title: "Contact us | Bread of Hope",
  },
  {
    path: "/gallery",
    h1: "Some of our activities",
    title: "Gallery | Bread of Hope",
  },
  {
    path: "/careers",
    h1: "Ready to make a difference?",
    title: "Careers | Bread of Hope",
  },
  {
    path: "/careers/media-intern",
    h1: "Media Intern",
    title: "Media Intern (careers) | Bread of Hope",
  },
  {
    path: "/impact",
    h1: "Learn more about our global impact",
    title: "Our impact | Bread of Hope",
  },
  {
    path: "/about",
    h1: "Feeding the body, soul, and spirit.",
    title: "About us | Bread of Hope",
  },
  {
    path: "/get-involved/volunteer",
    h1: "Become a Hope Dealer",
    title: "Volunteer | Bread of Hope",
  },
  {
    path: "/get-involved/partner",
    h1: "Partner with us",
    title: "Partner with us | Bread of Hope",
  },
];

test.describe("Phase 2 pages", () => {
  for (const p of pages) {
    test(`${p.path} renders with metadata and passes axe`, async ({ page }) => {
      test.setTimeout(90_000);
      const res = await gotoReady(page, p.path);
      expect(res?.status()).toBe(200);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(p.h1);
      await expect(page).toHaveTitle(p.title);
      const description = await page
        .locator('meta[name="description"]')
        .getAttribute("content");
      expect(description?.length ?? 0).toBeGreaterThan(50);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        "href",
        new RegExp(`${p.path}$`),
      );
      // No content placeholders leaking into the page.
      await expect(page.locator("body")).not.toContainText(
        /lorem ipsum|contact-form-7|example\.com/i,
      );
      expect(await seriousViolations(page)).toEqual([]);
    });
  }

  test("contact: map loads only on request", async ({ page }) => {
    await gotoReady(page, "/contact");
    await expect(page.locator('iframe[src*="maps.google.com"]')).toHaveCount(0);
    await page.getByRole("button", { name: "Show map" }).click();
    await expect(page.locator('iframe[src*="maps.google.com"]')).toHaveCount(1);
    await expect(
      page.getByRole("link", { name: "hello@breadhopelife.org" }).first(),
    ).toHaveAttribute("href", "mailto:hello@breadhopelife.org");
  });

  test("gallery: lightbox opens, navigates and closes", async ({ page }) => {
    await gotoReady(page, "/gallery");
    const tiles = page.getByRole("button", { name: /open photo/ });
    await expect(tiles).toHaveCount(9);
    await tiles.first().click();
    await expect(page.locator(".yarl__container")).toBeVisible();
    await expect(page.getByText("1 / 9")).toBeVisible();
    await page.keyboard.press("ArrowRight");
    await expect(page.getByText("2 / 9")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator(".yarl__container")).toHaveCount(0);
  });

  test("careers: list links to detail with an email application", async ({
    page,
  }) => {
    await gotoReady(page, "/careers");
    await page.getByRole("link", { name: "Social Media Intern" }).click();
    // Client-side navigation; allow for slow, busy CI machines.
    await expect(page).toHaveURL(/\/careers\/social-media-intern$/, {
      timeout: 20_000,
    });
    const apply = page.getByRole("link", { name: "Apply by email" });
    await expect(apply).toHaveAttribute(
      "href",
      /^mailto:.+subject=Application%3A%20Social%20Media%20Intern/,
    );
  });

  test("careers: unknown role is a 404", async ({ page }) => {
    const res = await gotoReady(page, "/careers/not-a-real-role");
    expect(res?.status()).toBe(404);
  });

  test("about: team section is reachable from the menu link", async ({
    page,
  }) => {
    await gotoReady(page, "/about#team");
    await expect(page.locator("#team")).toBeInViewport();
    await expect(
      page.locator("#team").getByRole("heading", { level: 3 }).first(),
    ).toBeVisible();
  });

  test("impact: report download hidden until a PDF exists", async ({
    page,
  }) => {
    await gotoReady(page, "/impact");
    await expect(
      page.getByRole("link", { name: /Download the report/ }),
    ).toHaveCount(0);
    await expect(
      page.getByRole("link", { name: /Volunteer/ }).first(),
    ).toBeVisible();
  });

  test("volunteer: apply section offers the volunteer inbox", async ({
    page,
  }) => {
    await gotoReady(page, "/get-involved/volunteer");
    await expect(
      page
        .locator("#apply")
        .getByRole("link", { name: /volunteer@breadhopelife\.org/ }),
    ).toHaveAttribute("href", /^mailto:volunteer@breadhopelife\.org/);
  });

  test("section roots redirect to their first page", async ({ request }) => {
    const res = await request.get("/get-involved", { maxRedirects: 0 });
    expect(res.status()).toBe(302);
    expect(res.headers()["location"]).toContain("/get-involved/volunteer");
  });

  test("nothing runs off the screen on phones", async ({ page, isMobile }) => {
    test.skip(!isMobile, "mobile only");
    test.setTimeout(90_000);
    for (const path of [
      ...pages.map((p) => p.path),
      "/",
      "/privacy",
      "/this-page-does-not-exist",
    ]) {
      await gotoReady(page, path);
      await page.addStyleTag({
        content:
          "[data-reveal]{opacity:1!important;translate:none!important;transform:none!important;transition:none!important}",
      });
      // body has overflow-x: clip, so check content directly: no visible text may
      // extend past the viewport (carousels, marquees and decoration excluded).
      const offenders = await page.evaluate(() => {
        const w = document.documentElement.clientWidth;
        return [...document.querySelectorAll("main *, header *, footer *")]
          .filter((el) => {
            if (
              el.closest(
                '[aria-roledescription="carousel"], [role="region"], [aria-hidden="true"]',
              )
            )
              return false;
            const text = [...el.childNodes].some(
              (n) => n.nodeType === 3 && n.textContent!.trim(),
            );
            return text && el.getBoundingClientRect().right > w + 1;
          })
          .slice(0, 3)
          .map(
            (el) =>
              `${el.tagName.toLowerCase()} "${el.textContent!.trim().slice(0, 40)}"`,
          );
      });
      expect(offenders, `${path} has content past the screen edge`).toEqual([]);
    }
  });
});
