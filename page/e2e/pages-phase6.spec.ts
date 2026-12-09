import { expect, test } from "@playwright/test";
import { gotoReady, seriousViolations } from "./helpers";

test.describe("Phase 6: Give hub", () => {
  test("give page lists live and past campaigns", async ({ page }) => {
    await gotoReady(page, "/give");
    await expect(page).toHaveTitle("Give | Bread of Hope");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Donation",
    );

    const causes = page.locator("#causes");
    await expect(
      causes.getByRole("heading", { name: "Donate to our causes" }),
    ).toBeVisible();
    // The four active campaigns, each a link to its page.
    for (const name of [
      "Support all our programs",
      "Feed a Child",
      "Off The Street, Back To School",
      "Help us build the HopeFull app",
    ])
      await expect(
        causes.getByRole("link", { name, exact: true }),
      ).toHaveAttribute("href", /^\/campaigns\//);
    // Ended campaigns are set apart.
    await expect(
      causes.getByRole("heading", { name: "Past campaigns" }),
    ).toBeVisible();
    await expect(
      causes.getByRole("link", { name: /Support our 2025 Hope Tour/ }),
    ).toBeVisible();
  });

  test("FAQ opens", async ({ page }) => {
    await gotoReady(page, "/give");
    const q = page.getByRole("button", {
      name: "Is my donation tax-deductible?",
    });
    await q.click();
    await expect(q).toHaveAttribute("aria-expanded", "true");
    await expect(page.getByText(/EIN 88-0791190/)).toBeVisible();
  });

  test("give page has no serious accessibility violations", async ({
    page,
  }) => {
    await gotoReady(page, "/give");
    expect(await seriousViolations(page)).toEqual([]);
  });

  test("/donate goes to the campaign or the grid until Phase 7", async ({
    request,
  }) => {
    const toCampaign = await request.get(
      "/donate?campaign=feed-a-child&amount=50",
      { maxRedirects: 0 },
    );
    expect(toCampaign.status()).toBe(307);
    expect(toCampaign.headers().location).toMatch(/\/campaigns\/feed-a-child$/);

    const toGrid = await request.get("/donate", { maxRedirects: 0 });
    expect(toGrid.headers().location).toMatch(/\/give#causes$/);

    // A closed campaign isn't a donate target.
    const closed = await request.get("/donate?campaign=hope-tour-2025", {
      maxRedirects: 0,
    });
    expect(closed.headers().location).toMatch(/\/give#causes$/);
  });
});
