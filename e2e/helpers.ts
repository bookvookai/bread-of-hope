import type { Page } from "@playwright/test";

/** Navigate and wait until React has hydrated (see HydrationMarker). */
export async function gotoReady(page: Page, path: string) {
  const res = await page.goto(path);
  await page
    .locator("html[data-hydrated]")
    .waitFor({ state: "attached", timeout: 30_000 });
  return res;
}
