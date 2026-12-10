import { expect, test, type APIRequestContext } from "@playwright/test";
import Stripe from "stripe";
import { gotoReady, seriousViolations } from "./helpers";

/**
 * Phase 7 donations, end to end against the production build with the local
 * file ledger (playwright.config.ts sets the env). Stripe itself isn't called:
 * webhook events are signed locally with the test secret, exactly as Stripe
 * signs them. Real Stripe test-mode runs are the manual matrix (§9.5).
 */
const WEBHOOK_SECRET = "whsec_e2e_test_secret";
const ADMIN = "e2e-admin-token-0123456789abcdef";

// Unique ids per run, so re-runs against a reused server don't collide.
const run = Date.now().toString(36);

function event(type: string, object: Record<string, unknown>) {
  return {
    id: `evt_${run}_${Math.random().toString(36).slice(2)}`,
    object: "event",
    type,
    api_version: "2026-11-18.endive",
    created: Math.floor(Date.now() / 1000),
    livemode: false,
    pending_webhooks: 0,
    request: null,
    data: { object },
  };
}

async function send(
  request: APIRequestContext,
  body: unknown,
  secret = WEBHOOK_SECRET,
) {
  const payload = JSON.stringify(body);
  const signature = Stripe.webhooks.generateTestHeaderString({
    payload,
    secret,
  });
  return request.post("/api/webhooks/stripe", {
    data: payload,
    headers: {
      "stripe-signature": signature,
      "content-type": "application/json",
    },
  });
}

const session = (pi: string, over: Record<string, unknown> = {}) => ({
  id: `cs_test_${pi}`,
  object: "checkout.session",
  mode: "payment",
  payment_status: "paid",
  payment_intent: pi,
  payment_link: null,
  subscription: null,
  amount_total: 5000,
  created: Math.floor(Date.now() / 1000),
  metadata: {
    campaign_slug: "help-us-build-the-hopefull-app",
    covered_fee: "0",
    anonymous: "false",
  },
  customer_details: { email: "ada@example.org", name: "Ada Okafor" },
  custom_fields: [{ key: "display_name", text: { value: "Ada O." } }],
  ...over,
});

async function exportCsv(request: APIRequestContext, campaign: string) {
  const res = await request.get(`/api/donations/export?campaign=${campaign}`, {
    headers: { authorization: `Bearer ${ADMIN}` },
  });
  expect(res.status()).toBe(200);
  return res.text();
}

test.describe("Phase 7: donate form", () => {
  test("/donate is prefilled and lists only live campaigns", async ({
    page,
  }) => {
    await gotoReady(
      page,
      "/donate?campaign=feed-a-child&amount=50&frequency=monthly",
    );
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Donate");
    const giveTo = page.getByLabel("Give to");
    await expect(giveTo).toHaveValue("feed-a-child");
    const options = await giveTo.locator("option").allTextContents();
    expect(options).toContain("Support all our programs");
    expect(options).not.toContain("Support our 2025 Hope Tour"); // closed
    await expect(page.getByLabel("Amount (USD)")).toHaveValue("50.00");
    await expect(page.getByRole("radio", { name: "Monthly" })).toBeChecked();
    await expect(
      page.getByRole("button", { name: "Donate $50 a month" }),
    ).toBeVisible();
  });

  test("covering the fee updates the total", async ({ page }) => {
    await gotoReady(page, "/donate?campaign=feed-a-child&amount=50");
    await page.getByLabel(/Cover the processing fee/).check();
    // (5000 + 30) / (1 − 2.9%) = 5180.2… → 5181 cents
    await expect(
      page.getByRole("button", { name: "Donate $51.81" }),
    ).toBeVisible();
  });

  test("the server checks the policy agreement and the human check", async ({
    page,
  }) => {
    await gotoReady(page, "/campaigns/feed-a-child");
    const donate = page.getByRole("button", { name: /^Donate \$/ });
    await donate.click();
    await expect(
      page.getByText("Please agree to the donation policy."),
    ).toBeVisible();

    await page.getByRole("checkbox", { name: /I agree to the/ }).check();
    await donate.click();
    // No Turnstile secret in this build: production fails closed.
    await expect(
      page.getByText("We couldn't verify you're human."),
    ).toBeVisible();
  });

  test("donate pages have no serious accessibility violations", async ({
    page,
  }) => {
    test.setTimeout(120_000);
    for (const path of [
      "/donate",
      "/donate/thank-you",
      "/donate/cancelled",
      "/donor",
    ]) {
      await gotoReady(page, path);
      expect(await seriousViolations(page), path).toEqual([]);
    }
  });

  test("thank-you, cancelled and donor pages", async ({ page }) => {
    await gotoReady(page, "/donate/thank-you");
    await expect(
      page.getByRole("heading", { level: 2, name: "Thank you for your gift." }),
    ).toBeVisible();
    await gotoReady(page, "/donate/cancelled?campaign=feed-a-child");
    await expect(page.getByRole("link", { name: "Try again" })).toHaveAttribute(
      "href",
      "/campaigns/feed-a-child#donate",
    );
    await gotoReady(page, "/donor");
    await expect(
      page.getByText("Online account access is being set up."),
    ).toBeVisible();
  });
});

test.describe("Phase 7: Stripe webhook → ledger", () => {
  test.describe.configure({ mode: "serial" });
  // HTTP-only and it changes shared totals: run once (desktop).
  test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name !== "desktop", "runs once, on desktop");
  });
  const pi = `pi_${run}_a`;
  const campaign = "help-us-build-the-hopefull-app";

  test("rejects unsigned or wrongly signed events", async ({ request }) => {
    const unsigned = await request.post("/api/webhooks/stripe", {
      data: "{}",
    });
    expect(unsigned.status()).toBe(400);
    const wrong = await send(
      request,
      event("checkout.session.completed", session(pi)),
      "whsec_not_the_secret",
    );
    expect(wrong.status()).toBe(400);
  });

  test("records a gift once, even if Stripe delivers it twice", async ({
    request,
    page,
  }) => {
    const e = event("checkout.session.completed", session(pi));
    expect((await send(request, e)).status()).toBe(200);
    expect((await send(request, e)).status()).toBe(200); // duplicate

    const csv = await exportCsv(request, campaign);
    const rows = csv
      .trim()
      .split(/\r\n/)
      .filter((r) => r.includes(pi));
    expect(rows).toHaveLength(1);
    expect(rows[0]).toContain(",succeeded,site_form,no,50.00,");
    expect(rows[0]).toContain("Ada O.");

    await gotoReady(page, `/campaigns/${campaign}`);
    await expect(
      page
        .getByRole("progressbar", {
          name: "Help us build the HopeFull app: amount raised",
          exact: true,
        })
        .first(),
    ).toHaveAttribute("aria-valuetext", /^\$50 raised/);
  });

  test("a refund lowers the total", async ({ request, page }) => {
    const res = await send(
      request,
      event("charge.refunded", {
        id: `ch_${run}`,
        object: "charge",
        payment_intent: pi,
        amount: 5000,
        amount_refunded: 2000,
        refunded: false,
      }),
    );
    expect(res.status()).toBe(200);
    const csv = await exportCsv(request, campaign);
    expect(csv).toMatch(new RegExp(`20\\.00,30\\.00,no,.*${pi}`));
    await gotoReady(page, `/campaigns/${campaign}`);
    await expect(
      page
        .getByRole("progressbar", {
          name: "Help us build the HopeFull app: amount raised",
          exact: true,
        })
        .first(),
    ).toHaveAttribute("aria-valuetext", /^\$30 raised/);
  });

  test("a late 'pending' never overwrites 'succeeded'; bank debits count only when cleared", async ({
    request,
  }) => {
    // Out-of-order delivery for the gift above.
    await send(
      request,
      event(
        "checkout.session.completed",
        session(pi, { payment_status: "unpaid" }),
      ),
    );
    let csv = await exportCsv(request, campaign);
    expect(csv.split(/\r\n/).find((r) => r.includes(pi))).toContain(
      ",succeeded,",
    );

    // A bank (ACH) gift: pending first, then failed.
    const ach = `pi_${run}_ach`;
    await send(
      request,
      event(
        "checkout.session.completed",
        session(ach, { payment_status: "unpaid" }),
      ),
    );
    csv = await exportCsv(request, campaign);
    expect(csv.split(/\r\n/).find((r) => r.includes(ach))).toContain(
      ",pending,",
    );
    await send(
      request,
      event(
        "checkout.session.async_payment_failed",
        session(ach, { payment_status: "unpaid" }),
      ),
    );
    csv = await exportCsv(request, campaign);
    expect(csv.split(/\r\n/).find((r) => r.includes(ach))).toContain(
      ",failed,",
    );
  });

  test("the export is staff-only", async ({ request }) => {
    expect((await request.get("/api/donations/export")).status()).toBe(401);
    expect(
      (
        await request.get("/api/donations/export", {
          headers: { authorization: "Bearer wrong-token-0123456789abcdef" },
        })
      ).status(),
    ).toBe(401);
  });
});
