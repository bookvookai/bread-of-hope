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
});

test.describe("Phase 6: campaign pages", () => {
  test("live campaign: progress, give by card, share", async ({ page }) => {
    await gotoReady(page, "/campaigns/feed-a-child");
    await expect(page).toHaveTitle("Feed a Child | Bread of Hope");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Feed a Child",
    );
    await expect(
      page.getByRole("progressbar", { name: "Feed a Child: amount raised" }),
    ).toHaveAttribute("aria-valuemax", "6500");
    await expect(
      page.getByRole("heading", { name: "Give by card" }),
    ).toBeVisible();
    // The real donate form (Phase 7), posting to the checkout Server Action.
    await expect(
      page.getByRole("button", { name: /^Donate \$/ }),
    ).toBeVisible();
    // "Give in naira" depends on whether the campaign has a BridgePay
    // widget in the Studio, so it isn't checked here.
    await expect(
      page
        .getByRole("link", { name: "Hope Meal Initiative" })
        .or(page.getByRole("link", { name: /Hope Meal Initiative/ })),
    ).toHaveAttribute("href", "/programs/hope-meal-initiative");
    // Other live campaigns, not this one.
    const others = page.getByRole("region", { name: "More causes to support" });
    await expect(others.getByRole("article")).toHaveCount(3);
  });

  test("QR code opens with PNG and SVG downloads", async ({
    page,
    request,
  }) => {
    await gotoReady(page, "/campaigns/feed-a-child");
    await page.getByRole("button", { name: "Show QR code" }).click();
    const dialog = page.getByRole("dialog", { name: "QR code" });
    await expect(dialog.getByRole("img")).toBeVisible();
    await expect(
      dialog.getByRole("link", { name: "Download PNG" }),
    ).toHaveAttribute("href", "/campaigns/feed-a-child/qr.png");

    const svg = await request.get("/campaigns/feed-a-child/qr.svg");
    expect(svg.headers()["content-type"]).toContain("image/svg+xml");
    const png = await request.get("/campaigns/feed-a-child/qr.png");
    expect(png.headers()["content-type"]).toBe("image/png");
  });

  test("ended campaign points to live ones and takes no gifts", async ({
    page,
  }) => {
    await gotoReady(page, "/campaigns/hope-tour-2025");
    await expect(page.getByText("This campaign has ended.")).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Give by card" }),
    ).toHaveCount(0);
    await expect(
      page.getByRole("heading", { name: "Give in Naira" }),
    ).toHaveCount(0);
    await expect(
      page.getByRole("link", { name: "See live campaigns" }),
    ).toHaveAttribute("href", "/give#causes");
    await expect(
      page.getByRole("heading", { name: "Campaigns you can still support" }),
    ).toBeVisible();
  });

  test("unknown campaign is a real 404; old URLs redirect", async ({
    request,
  }) => {
    expect((await request.get("/campaigns/nope")).status()).toBe(404);
    const old = await request.get("/donations/feedachild-2/", {
      maxRedirects: 0,
    });
    expect(old.status()).toBe(301);
    expect(old.headers().location).toMatch(/\/campaigns\/feed-a-child$/);
  });

  test("campaign pages have no serious accessibility violations", async ({
    page,
  }) => {
    test.setTimeout(90_000);
    for (const path of [
      "/campaigns/feed-a-child",
      "/campaigns/hope-tour-2025",
    ]) {
      await gotoReady(page, path);
      expect(await seriousViolations(page), path).toEqual([]);
    }
  });
});
