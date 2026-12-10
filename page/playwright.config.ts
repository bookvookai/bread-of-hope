import os from "node:os";
import path from "node:path";
import { defineConfig, devices } from "@playwright/test";

const PORT = Number(process.env.PORT ?? 3100);
const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? `http://localhost:${PORT}`;

/**
 * E2E runs against a production build (`next build && next start`) so we test
 * what ships. Set PLAYWRIGHT_BASE_URL to point at a preview deploy instead.
 */
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  // Full pages + axe are CPU-heavy; too many workers starves `next start`.
  workers: process.env.CI ? 2 : 4,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL,
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "desktop",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1440, height: 900 },
      },
      testIgnore: /perf\.spec/,
    },
    // HTTP-only redirect checks run once (desktop).
    {
      name: "mobile",
      use: { ...devices["Pixel 7"] },
      testIgnore: [/redirects\.spec/, /perf\.spec/],
    },
    // Performance budgets run last, alone (see e2e/perf.spec.ts).
    {
      name: "perf",
      use: { ...devices["Pixel 7"] },
      testMatch: /perf\.spec/,
      dependencies: ["desktop", "mobile"],
      fullyParallel: false,
    },
  ],
  webServer: process.env.PLAYWRIGHT_BASE_URL
    ? undefined
    : {
        command: `bun run build && bun run start --port ${PORT}`,
        url: baseURL,
        timeout: 300_000,
        reuseExistingServer: !process.env.CI,
        env: {
          SHOW_DEV_ROUTES: "1",
          // Donations (e2e/donations.spec.ts): local file ledger, a test
          // webhook secret, no real Stripe key (checkout isn't called).
          DONATIONS_LEDGER: "file",
          DONATIONS_LEDGER_FILE: path.join(
            os.tmpdir(),
            `boh-e2e-ledger-${Date.now()}.json`,
          ),
          STRIPE_WEBHOOK_SECRET: "whsec_e2e_test_secret",
          DONATIONS_ADMIN_TOKEN: "e2e-admin-token-0123456789abcdef",
        },
      },
});
