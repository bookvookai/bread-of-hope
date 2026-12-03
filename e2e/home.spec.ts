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

  test("hero shows the headline stat and primary actions", async ({ page }) => {
    await gotoReady(page, "/");
    const hero = page.locator("main > section").first();
    await expect(hero.getByText("18,356")).toBeVisible();
    await expect(
      hero.getByRole("link", { name: "Donate now" }),
    ).toHaveAttribute("href", "/donate");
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

  test("mobile 4G: LCP under 2.5s and no layout shift", async ({
    page,
    browserName,
    isMobile,
  }) => {
    test.skip(
      browserName !== "chromium" || !isMobile,
      "CDP throttling, mobile profile",
    );
    test.setTimeout(90_000);
    const cdp = await page.context().newCDPSession(page);
    // Roughly "fast 4G" + a mid-range phone CPU.
    await cdp.send("Network.emulateNetworkConditions", {
      offline: false,
      latency: 150,
      downloadThroughput: (9 * 1024 * 1024) / 8,
      uploadThroughput: (1.5 * 1024 * 1024) / 8,
    });
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    // First-visit conditions: nothing cached between the 3 runs.
    await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
    await page.addInitScript(() => {
      const w = window as unknown as { __lcp: number; __cls: number };
      w.__lcp = 0;
      w.__cls = 0;
      new PerformanceObserver((list) => {
        for (const e of list.getEntries()) w.__lcp = e.startTime;
      }).observe({ type: "largest-contentful-paint", buffered: true });
      new PerformanceObserver((list) => {
        for (const e of list.getEntries() as (PerformanceEntry & {
          value: number;
          hadRecentInput: boolean;
        })[])
          if (!e.hadRecentInput) w.__cls += e.value;
      }).observe({ type: "layout-shift", buffered: true });
    });
    // Best of 3 loads: measures the page, not a busy test machine.
    let lcp = Infinity;
    let cls = 0;
    for (let run = 0; run < 3; run++) {
      await page.goto("/", { waitUntil: "load" });
      await page.waitForTimeout(1500);
      const m = await page.evaluate(() => {
        const w = window as unknown as { __lcp: number; __cls: number };
        return { lcp: w.__lcp, cls: w.__cls };
      });
      lcp = Math.min(lcp, m.lcp);
      cls = Math.max(cls, m.cls);
    }
    console.log(
      `home mobile-4G best LCP ${Math.round(lcp)}ms, worst CLS ${cls.toFixed(3)}`,
    );
    expect(lcp).toBeLessThan(2500);
    expect(cls).toBeLessThan(0.1);
  });
});
