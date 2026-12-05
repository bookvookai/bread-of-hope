import { expect, test } from "@playwright/test";

/**
 * Performance budgets. Runs in its own Playwright project ("perf") after all
 * other tests finish, with one worker, so CPU contention doesn't skew timings.
 */
test.describe("performance", () => {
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
