/**
 * bun run stripe:sync-links
 *
 * Makes Stripe's Payment Links match the campaign list (P7.13): creates a
 * link for each live campaign, switches off links for ended ones, replaces a
 * link when its amount settings change. Safe to run any time; running it
 * twice changes nothing.
 *
 * Prints campaign → link, and writes "card only" QR codes (PNG + SVG) to
 * exports/payment-links/ for print. Needs STRIPE_SECRET_KEY and a ledger
 * (Sanity in production, .data/ locally). The site picks up new links within
 * an hour, or immediately via POST /api/donations/sync-links.
 *
 * Campaigns come from Sanity (published).
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { getLedger } from "../src/lib/donations/ledger";
import { syncCampaignPaymentLinks } from "../src/lib/donations/payment-links";
import { getStripe } from "../src/lib/donations/stripe";
import { fetchCampaignsFresh } from "../src/sanity/data/fresh";
import { linkQrPng, linkQrSvg } from "../src/lib/qr";

const ledger = getLedger();
if (!ledger) {
  console.error(
    "No ledger configured (set NEXT_PUBLIC_SANITY_PROJECT_ID + SANITY_DONATIONS_TOKEN).",
  );
  process.exit(1);
}
if (!process.env.STRIPE_SECRET_KEY) {
  console.error("STRIPE_SECRET_KEY is not set.");
  process.exit(1);
}
const mode = process.env.STRIPE_SECRET_KEY.startsWith("sk_live_")
  ? "LIVE"
  : "test";
console.log(`Syncing payment links (${mode} mode, ${ledger.kind} ledger)…\n`);

const results = await syncCampaignPaymentLinks(
  await fetchCampaignsFresh(),
  getStripe(),
  ledger,
);

const out = path.join(process.cwd(), "exports", "payment-links");
await mkdir(out, { recursive: true });
for (const r of results) {
  console.log(`${r.action.padEnd(11)} ${r.campaign.padEnd(40)} ${r.url ?? ""}`);
  if (r.url) {
    await writeFile(
      path.join(out, `${r.campaign}-card.svg`),
      await linkQrSvg(r.url),
    );
    await writeFile(
      path.join(out, `${r.campaign}-card.png`),
      await linkQrPng(r.url),
    );
  }
}
console.log(`\nQR codes written to ${path.relative(process.cwd(), out)}/`);
