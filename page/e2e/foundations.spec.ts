import AxeBuilder from "@axe-core/playwright";
import { gotoReady } from "./helpers";
import { expect, test } from "@playwright/test";

test.describe("Phase 0 foundations", () => {
  test("home renders its headline", async ({ page }) => {
    await gotoReady(page, "/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "Feeding the body, soul, and spirit.",
    );
  });

  test("component library renders every section", async ({ page }) => {
    await gotoReady(page, "/dev/components");
    await expect(
      page.getByRole("heading", { level: 1, name: "Component library" }),
    ).toBeVisible();
    for (const name of [
      "Colour",
      "Typography",
      "Programmes",
      "Campaigns",
      "News",
      "Events",
      "People",
      "What are they saying about us?",
    ]) {
      await expect(
        page.getByRole("heading", { name, exact: true }),
      ).toBeVisible();
    }
    // Every image slot renders: a real photo where one exists, else a placeholder.
    const media = await page.locator("[data-placeholder], main img").count();
    expect(media).toBeGreaterThan(10);
  });

  test("component library has no serious accessibility violations", async ({
    page,
  }) => {
    test.setTimeout(90_000); // axe on a long page is slow on CI runners
    await gotoReady(page, "/dev/components");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.reload();
    // Measure the settled state: a reveal caught mid-fade has partial opacity,
    // which axe would report as low contrast.
    await page.addStyleTag({
      content:
        "[data-reveal]{opacity:1!important;translate:none!important;transform:none!important;transition:none!important}",
    });
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();
    const serious = results.violations.filter(
      (v) => v.impact === "serious" || v.impact === "critical",
    );
    expect(
      serious.map((v) => `${v.id}: ${v.nodes.length} × ${v.help}`),
    ).toEqual([]);
  });

  test("dialog opens, traps focus and closes with Escape", async ({ page }) => {
    await gotoReady(page, "/dev/components");
    const trigger = page.getByRole("button", { name: "Open a dialog" });
    await trigger.click();
    const dialog = page.getByRole("dialog", { name: "Scan to give" });
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test("accordion toggles", async ({ page }) => {
    await gotoReady(page, "/dev/components");
    const trigger = page.getByRole("button", { name: "Can I give monthly?" });
    await trigger.click();
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
  });

  test("testimonial slider moves with the next button", async ({ page }) => {
    // No auto-advance, so only the click moves it (otherwise it can race).
    await page.emulateMedia({ reducedMotion: "reduce" });
    await gotoReady(page, "/dev/components");
    const slider = page.getByRole("region", { name: "Testimonials" });
    const next = slider.getByRole("button", { name: "Next testimonial" });
    await next.scrollIntoViewIfNeeded();
    await next.click();
    await expect(
      slider.locator("[aria-roledescription=slide]:not([inert])"),
    ).toHaveAttribute("aria-label", /^2 of /);
  });
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("scroll-reveal content is visible", async ({ page }) => {
    await page.goto("/dev/components"); // no JS: never hydrates
    const revealed = page.getByText("Reveal up", { exact: true });
    await expect(revealed).toBeVisible();
    expect(await revealed.evaluate((el) => getComputedStyle(el).opacity)).toBe(
      "1",
    );
  });
});
