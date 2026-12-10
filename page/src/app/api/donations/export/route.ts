import { isAdminRequest } from "@/lib/donations/config";
import { getLedger } from "@/lib/donations/ledger";
import type { Donation } from "@/lib/donations/types";

const COLUMNS: [string, (d: Donation) => string | number][] = [
  ["date", (d) => d.createdAt],
  ["campaign", (d) => d.campaign],
  ["status", (d) => d.status],
  ["source", (d) => d.source],
  ["monthly", (d) => (d.recurring ? "yes" : "no")],
  ["amount_usd", (d) => (d.amount / 100).toFixed(2)],
  ["covered_fee_usd", (d) => (d.coveredFee / 100).toFixed(2)],
  ["refunded_usd", (d) => (d.refunded / 100).toFixed(2)],
  ["net_usd", (d) => ((d.amount - d.refunded) / 100).toFixed(2)],
  ["disputed", (d) => (d.disputed ? "yes" : "no")],
  ["donor_name", (d) => d.donorName ?? ""],
  ["donor_email", (d) => d.donorEmail ?? ""],
  ["public_name", (d) => (d.anonymous ? "Anonymous" : (d.displayName ?? ""))],
  ["company", (d) => d.company ?? ""],
  ["comment", (d) => d.comment ?? ""],
  ["stripe_payment", (d) => d.paymentIntentId ?? d.invoiceId ?? ""],
];

/** Quote a CSV cell; neutralise spreadsheet formulas (CSV injection). */
const cell = (v: string | number) => {
  let s = String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

/**
 * Treasurer's CSV (P7.18): every recorded gift, or one campaign's with
 * ?campaign=<slug>. Staff only: `Authorization: Bearer <DONATIONS_ADMIN_TOKEN>`.
 * Contains donor details, so it's never cached.
 */
export async function GET(request: Request) {
  if (!isAdminRequest(request))
    return new Response("Unauthorized", { status: 401 });
  const ledger = getLedger();
  if (!ledger) return new Response("Ledger not configured", { status: 503 });

  const campaign =
    new URL(request.url).searchParams.get("campaign") ?? undefined;
  if (campaign && !/^[a-z0-9-]+$/.test(campaign))
    return new Response("Bad campaign", { status: 400 });
  const rows = await ledger.listDonations(campaign);
  const csv = [
    COLUMNS.map(([h]) => h).join(","),
    ...rows.map((d) => COLUMNS.map(([, get]) => cell(get(d))).join(",")),
  ].join("\r\n");
  const name = `bread-of-hope-donations-${campaign ?? "all"}-${new Date().toISOString().slice(0, 10)}.csv`;
  return new Response(`﻿${csv}\r\n`, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="${name}"`,
      "cache-control": "no-store",
    },
  });
}
