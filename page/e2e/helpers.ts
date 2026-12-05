import type { Page } from "@playwright/test";

/** Navigate and wait until React has hydrated (see HydrationMarker). */
export async function gotoReady(page: Page, path: string) {
  const res = await page.goto(path);
  await page
    .locator("html[data-hydrated]")
    .waitFor({ state: "attached", timeout: 30_000 });
  return res;
}

/** Text elements extending past the viewport (carousels, marquees, decoration excluded). */
export async function offscreenText(page: Page) {
  await page.addStyleTag({
    content:
      "[data-reveal]{opacity:1!important;translate:none!important;transform:none!important;transition:none!important}",
  });
  return page.evaluate(() => {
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
}

/**
 * Serious/critical axe violations (WCAG 2.2 AA), with motion settled: reveals
 * shown, and CSS animations (grid fade-ins, hero text, counters' pop-ins) jumped
 * to their end state, so contrast isn't measured on half-faded text.
 */
export async function seriousViolations(page: Page) {
  const { default: AxeBuilder } = await import("@axe-core/playwright");
  await page.addStyleTag({
    content:
      "[data-reveal]{opacity:1!important;translate:none!important;transform:none!important;transition:none!important}" +
      "*,*::before,*::after{animation-duration:0s!important;animation-delay:0s!important}",
  });
  // Let the styles apply before scanning.
  await page.evaluate(
    () =>
      new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))),
  );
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
}
