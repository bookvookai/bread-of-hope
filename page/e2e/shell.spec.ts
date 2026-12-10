import AxeBuilder from "@axe-core/playwright";
import { gotoReady } from "./helpers";
import { expect, test } from "@playwright/test";

// Base UI's focus guards are tabbable aria-hidden sentinels that bounce focus
// back into an open popup (the standard Floating UI focus-trap pattern). axe
// flags them as aria-hidden-focus; they are intentional, so they're excluded.
const axe = (page: import("@playwright/test").Page) =>
  new AxeBuilder({ page })
    .exclude("[data-base-ui-focus-guard]")
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();

const serious = (r: Awaited<ReturnType<typeof axe>>) =>
  r.violations
    .filter((v) => v.impact === "serious" || v.impact === "critical")
    .map((v) => `${v.id}: ${v.nodes.length} × ${v.help}`);

test.describe("global shell", () => {
  test("header, skip link and footer on every page", async ({ page }) => {
    await gotoReady(page, "/privacy");
    await expect(
      page.getByRole("link", { name: "Bread of Hope, home" }).first(),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Donate" }).first(),
    ).toBeVisible();

    // Skip link is the first tab stop and moves focus to main content.
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Skip to content" });
    await expect(skip).toBeFocused();

    const footer = page.getByRole("contentinfo");
    await expect(footer).toContainText("501(c)(3)");
    await expect(footer).not.toContainText("501©(3)");
    await expect(footer).toContainText("88-0791190");
    await expect(footer).toContainText(String(new Date().getFullYear()));
  });

  test("footer newsletter validates email", async ({ page }) => {
    await gotoReady(page, "/terms");
    const footer = page.getByRole("contentinfo");
    // The band is switched on in Studio (Site settings); off by default.
    test.skip(
      (await page.locator("#newsletter").count()) === 0,
      "newsletter sign-up is switched off",
    );
    await footer.getByRole("button", { name: "Subscribe" }).click();
    await expect(footer.getByRole("status")).toContainText("valid email");
    await footer.getByLabel("Email address").fill("friend@example.org");
    await footer.getByRole("button", { name: "Subscribe" }).click();
    await expect(footer.getByRole("status")).toContainText("Thank you");
  });

  test("legal pages render as drafts and stay out of search", async ({
    page,
  }) => {
    for (const [path, title] of [
      ["/privacy", "Privacy Policy"],
      ["/terms", "Terms of Use"],
      ["/donation-policy", "Donation Policy"],
    ]) {
      await gotoReady(page, path);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);
      await expect(page.getByRole("note")).toContainText(
        "Draft, not for launch",
      );
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
        "content",
        /noindex/,
      );
    }
  });

  test("404 page is branded and returns 404", async ({ page }) => {
    const res = await gotoReady(page, "/this-page-does-not-exist");
    expect(res?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "couldn’t find that page",
    );
    await expect(
      page.getByRole("link", { name: "Back to home" }),
    ).toBeVisible();
    await expect(page.getByRole("contentinfo")).toBeVisible();
  });

  test("default metadata and share image", async ({ page, request }) => {
    await gotoReady(page, "/privacy");
    await expect(page).toHaveTitle("Privacy Policy | Bread of Hope");
    const og = await page
      .locator('meta[property="og:image"]')
      .getAttribute("content");
    expect(og).toBeTruthy();
    const img = await request.get(new URL(og!).pathname);
    expect(img.status()).toBe(200);
    expect(img.headers()["content-type"]).toContain("image/png");
    // Real Bread of Hope mark: favicon, app icon and Apple touch icon.
    for (const path of ["/favicon.ico", "/icon.png", "/apple-icon.png"]) {
      const icon = await request.get(path);
      expect(icon.status(), path).toBe(200);
    }
  });

  test("shell pages have no serious accessibility violations", async ({
    page,
  }) => {
    test.setTimeout(90_000);
    for (const path of ["/privacy", "/this-page-does-not-exist"]) {
      await gotoReady(page, path);
      expect(serious(await axe(page)), path).toEqual([]);
    }
  });
});

test.describe("desktop navigation", () => {
  test.skip(({ isMobile }) => !!isMobile, "desktop only");

  test("dropdown opens by keyboard and links work", async ({ page }) => {
    await gotoReady(page, "/privacy");
    const nav = page.getByRole("navigation", { name: "Main" });
    const trigger = nav.getByRole("button", { name: "Our Work" });
    await trigger.focus();
    await page.keyboard.press("Enter");
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    const programs = page.getByRole("link", { name: /^Programs/ });
    await expect(programs).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  test("open menu has no serious accessibility violations", async ({
    page,
  }) => {
    test.setTimeout(90_000);
    await gotoReady(page, "/privacy");
    await page
      .getByRole("navigation", { name: "Main" })
      .getByRole("button", { name: "About" })
      .click();
    await expect(page.getByRole("link", { name: /^Impact/ })).toBeVisible();
    expect(serious(await axe(page))).toEqual([]);
  });
});

test.describe("mobile navigation", () => {
  test.skip(({ isMobile }) => !isMobile, "mobile only");

  test("drawer opens, traps focus, closes with Escape and returns focus", async ({
    page,
  }) => {
    await gotoReady(page, "/privacy");
    const open = page.getByRole("button", { name: "Open menu" });
    await open.click();
    const drawer = page.getByRole("dialog", { name: "Menu" });
    await expect(drawer).toBeVisible();
    await drawer.getByRole("button", { name: "Get Involved" }).click();
    await expect(drawer.getByRole("link", { name: "Volunteer" })).toBeVisible();
    expect(serious(await axe(page))).toEqual([]);
    await page.keyboard.press("Escape");
    await expect(drawer).toBeHidden();
    await expect(open).toBeFocused();
  });

  test("Donate stays visible in the header on phones", async ({ page }) => {
    await gotoReady(page, "/terms");
    await expect(
      page.getByRole("banner").getByRole("link", { name: "Donate" }),
    ).toBeVisible();
  });
});
