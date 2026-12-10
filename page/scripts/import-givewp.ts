/**
 * bun run donations:import-givewp -- <export.csv> [--commit]
 *
 * Imports the GiveWP donation history (WP admin → Donations → Tools → Export)
 * into the ledger as `source: givewp_import`, so past gifts count towards
 * campaign totals and appear in the treasurer's export (P7.12).
 *
 * Dry run by default: prints what it would import. Add --commit to write.
 * Re-running is safe (records are keyed by the GiveWP donation ID).
 * Only completed / refunded gifts are imported; abandoned and failed ones
 * are skipped.
 */
import { readFile } from "node:fs/promises";
import { legacyCampaignSlugs } from "../src/content/redirects";
import { getLedger } from "../src/lib/donations/ledger";
import { fetchCampaignsFresh } from "../src/sanity/data/fresh";

const [file, ...flags] = process.argv.slice(2).filter((a) => a !== "--");
if (!file) {
  console.error(
    "Usage: bun run donations:import-givewp -- <export.csv> [--commit]",
  );
  process.exit(1);
}
const commit = flags.includes("--commit");

/** RFC 4180 CSV → rows of strings. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]!;
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") {
      row.push(cell);
      cell = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else cell += ch;
  }
  if (cell || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows.filter((r) => r.some((c) => c.trim()));
}

const rows = parseCsv((await readFile(file, "utf8")).replace(/^﻿/, ""));
const header = rows.shift()?.map((h) => h.trim().toLowerCase()) ?? [];
/** First column whose name matches one of the candidates. */
const col = (...names: string[]) =>
  header.findIndex((h) => names.some((n) => h === n || h.includes(n)));
const idx = {
  id: col("donation id", "id"),
  total: col("donation total", "amount", "total"),
  status: col("donation status", "status"),
  date: col("donation date", "date"),
  email: col("donor email", "email"),
  first: col("first name"),
  last: col("last name"),
  form: col("donation form title", "form title", "form"),
  anonymous: col("anonymous"),
  company: col("company"),
  comment: col("comment"),
  refunded: col("refund"),
};
if (idx.id < 0 || idx.total < 0 || idx.status < 0 || idx.form < 0) {
  console.error(
    "Couldn't find the ID / total / status / form columns. Header:",
    header,
  );
  process.exit(1);
}

const campaigns = await fetchCampaignsFresh();
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const campaignFor = (formTitle: string) => {
  const t = norm(formTitle);
  return (
    campaigns.find((c) => norm(c.title) === t)?.slug ??
    Object.entries(legacyCampaignSlugs).find(([old]) =>
      t.includes(norm(old)),
    )?.[1] ??
    campaigns.find(
      (c) => t.includes(norm(c.title)) || norm(c.title).includes(t),
    )?.slug ??
    "support-all-our-programs"
  );
};
const cents = (s: string) =>
  Math.round(Number(s.replace(/[^0-9.]/g, "")) * 100) || 0;
const get = (r: string[], i: number) => (i >= 0 ? (r[i] ?? "").trim() : "");

const ledger = commit ? getLedger() : null;
if (commit && !ledger) {
  console.error("No ledger configured.");
  process.exit(1);
}

let imported = 0;
let skipped = 0;
const totals = new Map<string, number>();
for (const r of rows) {
  const status = get(r, idx.status).toLowerCase();
  const refundedAll = status.includes("refund");
  if (!(
    status.includes("complete") ||
    status.includes("publish") ||
    refundedAll
  )) {
    skipped++;
    continue;
  }
  const amount = cents(get(r, idx.total));
  const campaign = campaignFor(get(r, idx.form));
  const refunded = refundedAll ? amount : cents(get(r, idx.refunded));
  const date = new Date(get(r, idx.date));
  totals.set(campaign, (totals.get(campaign) ?? 0) + amount - refunded);
  imported++;
  if (!ledger) continue;
  await ledger.upsertDonation({
    id: `donation.givewp-${get(r, idx.id)}`,
    campaign,
    source: "givewp_import",
    status: "succeeded",
    amount,
    refunded,
    recurring: false,
    donorName:
      [get(r, idx.first), get(r, idx.last)].filter(Boolean).join(" ") ||
      undefined,
    donorEmail: get(r, idx.email) || undefined,
    anonymous: /^(1|yes|true)$/i.test(get(r, idx.anonymous)),
    company: get(r, idx.company) || undefined,
    comment: get(r, idx.comment) || undefined,
    createdAt: Number.isNaN(date.getTime())
      ? new Date().toISOString()
      : date.toISOString(),
  });
}

console.log(
  `${commit ? "Imported" : "Would import"} ${imported} gifts (skipped ${skipped} not completed).`,
);
for (const [c, t] of totals)
  console.log(`  ${c.padEnd(40)} $${(t / 100).toFixed(2)}`);
if (!commit)
  console.log("\nDry run. Re-run with --commit to write to the ledger.");
