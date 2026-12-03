import { expect, test } from "@playwright/test";
import { gotoReady, offscreenText, seriousViolations } from "./helpers";

test.describe("Home", () => {
  test("renders with metadata, no placeholders and passes axe", async ({
    page,
  }) => {
    test.setTimeout(90_000);
    const res = await gotoReady(page, "/");
    expect(res?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Feeding the body, soul, and spirit.",
    );
    await expect(page).toHaveTitle(
      "Bread of Hope | Feeding the body, soul, and spirit",
    );
    // Next writes the root canonical without a trailing slash (e.g. "https://example.org").
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      /^https?:\/\/[^/]+\/?$/,
    );
    await expect(page.locator("body")).not.toContainText(
      /lorem ipsum|contact-form-7|example\.com|there are many variations/i,
    );
    expect(await seriousViolations(page)).toEqual([]);
  });

  test("hero slider: slide 1 first, dots switch slides, Discover more links", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" }); // no auto-rotation during this test
    await gotoReady(page, "/");
    const hero = page.getByRole("region", { name: "Bread of Hope highlights" });
    const slides = hero.locator('[aria-roledescription="slide"]');
    await expect(slides).toHaveCount(3);
    await expect(slides.nth(0)).toBeVisible();
    await expect(
      slides.nth(0).getByRole("link", { name: "Discover more" }),
    ).toHaveAttribute("href", "/about");
    // Inactive slides are hidden from assistive tech and not focusable.
    await expect(slides.nth(1)).toHaveAttribute("aria-hidden", "true");
    await expect(
      page.getByRole("button", { name: /Pause slideshow/ }),
    ).toHaveCount(0); // reduced motion: no autoplay

    await hero.getByRole("button", { name: /Show slide 3/ }).click();
    await expect(slides.nth(2)).not.toHaveAttribute("aria-hidden", "true");
    await expect(
      slides.nth(2).getByRole("heading", { level: 2 }),
    ).toContainText(/Every kind act towards\s*a child sparks\s*Hope/i);
    await expect(
      slides.nth(2).getByRole("button", { name: /Watch Video/ }),
    ).toBeVisible();
  });

  test("hero slider auto-advances and the pause button stops it", async ({
    page,
  }) => {
    test.setTimeout(60_000);
    await gotoReady(page, "/");
    const hero = page.getByRole("region", { name: "Bread of Hope highlights" });
    const dot = (n: number) =>
      hero.getByRole("button", { name: new RegExp(`Show slide ${n}`) });
    await page.mouse.move(5, 5); // keep the pointer off the hero (hover pauses it)
    await expect(dot(1)).toHaveAttribute("aria-current", "true");
    await expect(dot(2)).toHaveAttribute("aria-current", "true", {
      timeout: 12_000,
    });

    await hero.getByRole("button", { name: "Pause slideshow" }).click();
    await page.mouse.move(5, 5);
    await page.locator("body").focus();
    await expect(
      hero.getByRole("button", { name: "Play slideshow" }),
    ).toBeVisible();
    const current = () =>
      hero
        .locator('[aria-label^="Show slide"][aria-current="true"]')
        .getAttribute("aria-label");
    const pausedOn = await current();
    await page.waitForTimeout(8_500); // longer than one interval
    expect(await current()).toBe(pausedOn);
  });

  test("stats row matches the original (campaigns, funds, children, volunteers)", async ({
    page,
  }) => {
    await gotoReady(page, "/");
    await expect(page.getByText("Children served").first()).toBeVisible();
    await expect(
      page.locator("main").getByText("18,356").first(),
    ).toBeAttached();
  });

  test("urgent causes lists only active campaigns", async ({ page }) => {
    await gotoReady(page, "/");
    const urgent = page.getByRole("region", { name: "Find urgent causes" });
    await expect(
      urgent.getByRole("link", { name: "Feed a Child" }),
    ).toHaveCount(1);
    for (const ended of [
      "Summer Fundraising Campaign",
      "Support our 2025 Hope Tour",
      "Breakfast and a Book Summer Program",
    ]) {
      await expect(urgent.getByRole("link", { name: ended })).toHaveCount(0);
    }
  });

  test("quick donate builds the right /donate link", async ({ page }) => {
    await gotoReady(page, "/");
    const give = page.locator("#give");
    const cta = give.getByRole("link", { name: /^Give \$/ });
    await expect(cta).toHaveAttribute(
      "href",
      "/donate?campaign=support-all-our-programs&amount=25&frequency=once",
    );

    await give.getByText("Monthly", { exact: true }).click();
    await give.getByText("$100", { exact: true }).click();
    await expect(cta).toHaveText("Give $100 a month");
    await expect(cta).toHaveAttribute("href", /amount=100&frequency=monthly/);

    await give.getByText("Other", { exact: true }).click();
    const custom = give.getByLabel("Custom amount in US dollars");
    await custom.fill("3"); // below the $5 minimum
    await expect(give.getByText("Enter an amount")).toHaveAttribute(
      "aria-disabled",
      "true",
    );
    await custom.fill("40");
    await expect(
      give.getByRole("link", { name: "Give $40 a month" }),
    ).toHaveAttribute("href", /amount=40/);
  });

  test("nothing runs off the screen on phones", async ({ page, isMobile }) => {
    test.skip(!isMobile, "mobile only");
    await gotoReady(page, "/");
    expect(await offscreenText(page)).toEqual([]);
  });
});
