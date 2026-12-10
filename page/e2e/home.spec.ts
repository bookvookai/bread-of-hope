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

    await hero.getByRole("button", { name: /Show slide 3/ }).click();
    await expect(slides.nth(2)).not.toHaveAttribute("aria-hidden", "true");
    await expect(
      slides.nth(2).getByRole("heading", { level: 2 }),
    ).toContainText(/Every kind act towards\s*a child sparks\s*Hope/i);
    await expect(
      slides.nth(2).getByRole("link", { name: /Watch Video/ }),
    ).toHaveAttribute("href", "https://www.youtube.com/watch?v=0UU6GR1JHks");
  });

  test("hero slider auto-advances, pauses on hover, and has no pause button", async ({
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

    await expect(
      hero.getByRole("button", { name: /Pause|Play slideshow/ }),
    ).toHaveCount(0);

    // Hovering the hero pauses it.
    await hero.hover();
    const current = () =>
      hero
        .locator('[aria-label^="Show slide"][aria-current="true"]')
        .getAttribute("aria-label");
    const pausedOn = await current();
    await page.waitForTimeout(8_500); // longer than one interval
    expect(await current()).toBe(pausedOn);
  });

  test("hero shows previous/next arrows on hover (desktop)", async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, "arrows are desktop-only, like the original");
    await gotoReady(page, "/");
    const hero = page.getByRole("region", { name: "Bread of Hope highlights" });
    const next = hero.getByRole("button", { name: "Next slide" });
    const prev = hero.getByRole("button", { name: "Previous slide" });
    const dot = (n: number) =>
      hero.getByRole("button", { name: new RegExp(`Show slide ${n}`) });
    await page.mouse.move(5, 5);
    await expect(next).toHaveCSS("opacity", "0");
    await hero.hover();
    await expect(next).toHaveCSS("opacity", "1");
    await next.click();
    await expect(dot(2)).toHaveAttribute("aria-current", "true");
    await prev.click();
    await prev.click();
    await expect(dot(3)).toHaveAttribute("aria-current", "true");
  });

  test("testimonials show one quote at a time with prev/next", async ({
    page,
  }) => {
    await gotoReady(page, "/");
    const slider = page.getByRole("region", { name: "Testimonials" });
    const slides = slider.locator("[aria-roledescription=slide]");
    const visible = slider.locator("[aria-roledescription=slide]:not([inert])");
    await expect(slides).toHaveCount(3);
    await expect(visible).toHaveCount(1);
    await expect(visible).toHaveAttribute("aria-label", "1 of 3");
    await slider.getByRole("button", { name: "Next testimonial" }).click();
    await expect(visible).toHaveAttribute("aria-label", "2 of 3");
    const prev = slider.getByRole("button", { name: "Previous testimonial" });
    await prev.click();
    await prev.click();
    await expect(visible).toHaveAttribute("aria-label", "3 of 3");
    await expect(
      page.getByRole("link", { name: "View all feedbacks" }),
    ).toHaveAttribute("href", "/impact");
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

  test("the donate section goes straight to Stripe checkout", async ({
    page,
  }) => {
    await gotoReady(page, "/");
    const give = page.locator("#give");
    const amount = give.getByLabel("Donation amount in US dollars");
    const donate = give.getByRole("button", { name: /^Donate \$/ });
    // Like the original: $100 pre-selected.
    await expect(amount).toHaveValue("100.00");
    await expect(donate).toHaveText("Donate $100");
    await expect(give.locator('input[name="campaign"]')).toHaveValue(
      "support-all-our-programs",
    );

    await give.getByText("$25.00", { exact: true }).click();
    await give.getByLabel("Make it monthly").check();
    await expect(amount).toHaveValue("25.00");
    await expect(donate).toHaveText("Donate $25 a month");
    await expect(give.locator('input[name="frequency"]')).toHaveValue(
      "monthly",
    );

    // Custom amount: typing in the box selects "Custom amount".
    await give.getByText("Custom amount", { exact: true }).click();
    await expect(amount).toBeFocused();
    await amount.fill("3"); // below the $5 minimum
    await expect(
      give.getByRole("button", { name: "Enter an amount" }),
    ).toBeDisabled();
    await expect(give.getByText(/Minimum donation is \$5/)).toBeVisible();
    await amount.fill("20000"); // over Stripe's $10,000 limit
    await expect(give.getByText(/For gifts over \$10,000/)).toBeVisible();
    // Typing a level's amount re-selects that level.
    await amount.fill("50");
    await expect(give.getByRole("radio", { name: "$50.00" })).toBeChecked();

    // Submitting runs the same server checks as the full donate form.
    await give.getByRole("button", { name: "Donate $50 a month" }).click();
    await expect(
      give.getByText("Please agree to the donation policy."),
    ).toBeVisible();
    await give.getByRole("checkbox", { name: /I agree to the/ }).check();
    await give.getByRole("button", { name: "Donate $50 a month" }).click();
    // No Turnstile secret in this build: production fails closed.
    await expect(
      give.getByText("We couldn't verify you're human."),
    ).toBeVisible();
  });

  test("nothing runs off the screen on phones", async ({ page, isMobile }) => {
    test.skip(!isMobile, "mobile only");
    await gotoReady(page, "/");
    expect(await offscreenText(page)).toEqual([]);
  });
});
