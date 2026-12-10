import "server-only";
import { createClient, type SanityClient } from "@sanity/client";
import { apiVersion, projectId, sanityConfigured } from "@/sanity/env";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import {
  type CampaignPaymentLink,
  type CampaignTotals,
  type Donation,
  STATUS_RANK,
} from "./types";

export type SubscriptionRecord = {
  id: string; // `subscription.<sub id>`
  subscriptionId: string;
  campaign: string;
  status: string;
  amount: number;
  donorEmail?: string;
  updatedAt: string;
};

/**
 * The donation ledger (REBUILD-PLAN §9.3, decided 2026-12-09: a private
 * Sanity dataset). Two adapters behind one interface:
 *
 * - **sanity**: production. A separate, private dataset (default
 *   "donations"), written with a server-only token. Document ids contain a
 *   dot (`donation.pi_…`), which Sanity also keeps out of public reads.
 * - **file**: development and tests (`.data/donations.json`), so the whole
 *   flow runs without a Sanity project. Never used in production.
 */
export interface Ledger {
  kind: "sanity" | "file";
  /** Create, or merge into an existing record. Never downgrades status. */
  upsertDonation(
    d: Partial<Donation> & Pick<Donation, "id">,
  ): Promise<Donation>;
  findByPaymentIntent(paymentIntentId: string): Promise<Donation | null>;
  listDonations(campaign?: string): Promise<Donation[]>;
  campaignTotals(
    campaign: string,
    recentLimit?: number,
  ): Promise<CampaignTotals>;
  saveSubscription(s: SubscriptionRecord): Promise<void>;
  getSubscription(subscriptionId: string): Promise<SubscriptionRecord | null>;
  getPaymentLink(campaign: string): Promise<CampaignPaymentLink | null>;
  listPaymentLinks(): Promise<CampaignPaymentLink[]>;
  savePaymentLink(link: CampaignPaymentLink): Promise<void>;
  campaignForPaymentLink(paymentLinkId: string): Promise<string | null>;
}

const DEFAULTS: Omit<Donation, "id" | "campaign" | "createdAt" | "updatedAt"> =
  {
    source: "site_form",
    status: "pending",
    amount: 0,
    coveredFee: 0,
    refunded: 0,
    disputed: false,
    currency: "usd",
    recurring: false,
    anonymous: false,
  };

/** Merge an update into a record without ever lowering its status. */
export function mergeDonation(
  existing: Donation | null,
  patch: Partial<Donation> & Pick<Donation, "id">,
  now = new Date().toISOString(),
): Donation {
  const base: Donation = existing ?? {
    ...DEFAULTS,
    campaign: "support-all-our-programs",
    createdAt: now,
    updatedAt: now,
    id: patch.id,
  };
  const clean = Object.fromEntries(
    Object.entries(patch).filter(([, v]) => v !== undefined),
  ) as Partial<Donation>;
  const merged: Donation = { ...base, ...clean, updatedAt: now };
  if (existing && clean.status) {
    merged.status =
      STATUS_RANK[clean.status] >= STATUS_RANK[existing.status]
        ? clean.status
        : existing.status;
  }
  // Refunds only grow (Stripe reports the cumulative refunded amount).
  if (existing && clean.refunded !== undefined)
    merged.refunded = Math.max(existing.refunded, clean.refunded);
  if (existing) merged.createdAt = existing.createdAt;
  return merged;
}

export function totalsFrom(
  donations: Donation[],
  campaign: string,
  recentLimit = 5,
): CampaignTotals {
  const ok = donations
    .filter((d) => d.campaign === campaign && d.status === "succeeded")
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return {
    raised: ok.reduce((sum, d) => sum + d.amount - d.refunded, 0),
    donors: ok.length,
    recent: ok
      .filter((d) => d.refunded < d.amount)
      .slice(0, recentLimit)
      .map(({ displayName, anonymous, amount, createdAt }) => ({
        displayName,
        anonymous,
        amount,
        createdAt,
      })),
  };
}

/* ------------------------------------------------------------------ */
/* File adapter (dev / tests)                                          */
/* ------------------------------------------------------------------ */

type FileData = {
  donations: Record<string, Donation>;
  subscriptions: Record<string, SubscriptionRecord>;
  links: Record<string, CampaignPaymentLink>;
};

function fileLedger(file: string): Ledger {
  let queue: Promise<unknown> = Promise.resolve();
  const read = async (): Promise<FileData> => {
    try {
      return JSON.parse(await readFile(file, "utf8")) as FileData;
    } catch {
      return { donations: {}, subscriptions: {}, links: {} };
    }
  };
  const write = async (data: FileData) => {
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, JSON.stringify(data, null, 2));
  };
  /** Serialise read-modify-write so concurrent webhooks don't clobber. */
  const update = <T>(fn: (data: FileData) => T): Promise<T> => {
    const run = queue.then(async () => {
      const data = await read();
      const result = fn(data);
      await write(data);
      return result;
    });
    queue = run.catch(() => undefined);
    return run;
  };

  return {
    kind: "file",
    upsertDonation: (d) =>
      update((data) => {
        const merged = mergeDonation(data.donations[d.id] ?? null, d);
        data.donations[d.id] = merged;
        return merged;
      }),
    findByPaymentIntent: async (pi) =>
      Object.values((await read()).donations).find(
        (d) => d.paymentIntentId === pi,
      ) ?? null,
    listDonations: async (campaign) =>
      Object.values((await read()).donations)
        .filter((d) => !campaign || d.campaign === campaign)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    campaignTotals: async (campaign, limit) =>
      totalsFrom(Object.values((await read()).donations), campaign, limit),
    saveSubscription: (s) =>
      update((data) => {
        data.subscriptions[s.id] = s;
      }),
    getSubscription: async (id) =>
      (await read()).subscriptions[`subscription.${id}`] ?? null,
    getPaymentLink: async (campaign) =>
      (await read()).links[`paymentLink.${campaign}`] ?? null,
    listPaymentLinks: async () => Object.values((await read()).links),
    savePaymentLink: (l) =>
      update((data) => {
        data.links[l.id] = l;
      }),
    campaignForPaymentLink: async (plink) => {
      const links = Object.values((await read()).links);
      const hit = links.find(
        (l) =>
          l.paymentLinkId === plink ||
          l.history.some((h) => h.paymentLinkId === plink),
      );
      return hit?.campaign ?? null;
    },
  };
}

/* ------------------------------------------------------------------ */
/* Sanity adapter (production)                                         */
/* ------------------------------------------------------------------ */

/** A Sanity document without its system fields (`_id`, `_rev`, …). */
const fields = (doc: Record<string, unknown>) =>
  Object.fromEntries(Object.entries(doc).filter(([k]) => !k.startsWith("_")));

function sanityLedger(client: SanityClient): Ledger {
  const getDonation = (id: string) =>
    client.getDocument<Donation & { _id: string }>(id);
  const toDonation = (doc: Record<string, unknown>): Donation => ({
    ...(fields(doc) as unknown as Omit<Donation, "id">),
    id: doc._id as string,
  });

  return {
    kind: "sanity",
    async upsertDonation(d) {
      // Optimistic concurrency: retry if another webhook wrote in between.
      for (let attempt = 0; attempt < 5; attempt++) {
        const existing = await getDonation(d.id);
        const merged = mergeDonation(existing ? toDonation(existing) : null, d);
        const { id, ...fields } = merged;
        try {
          if (existing) {
            await client
              .patch(id)
              .ifRevisionId(existing._rev as string)
              .set(fields)
              .commit();
          } else {
            await client.create({ _id: id, _type: "donation", ...fields });
          }
          return merged;
        } catch (e) {
          const status = (e as { statusCode?: number }).statusCode;
          if (status !== 409) throw e;
        }
      }
      throw new Error(`Could not save ${d.id} after retries`);
    },
    async findByPaymentIntent(pi) {
      const doc = await client.fetch<Record<string, unknown> | null>(
        `*[_type == "donation" && paymentIntentId == $pi][0]`,
        { pi },
      );
      return doc ? toDonation(doc) : null;
    },
    async listDonations(campaign) {
      const docs = await client.fetch<Record<string, unknown>[]>(
        `*[_type == "donation" && (!defined($c) || campaign == $c)] | order(createdAt desc)`,
        { c: campaign ?? null },
      );
      return docs.map(toDonation);
    },
    async campaignTotals(campaign, limit = 5) {
      const r = await client.fetch<{
        raised: number | null;
        refunded: number | null;
        donors: number;
        recent: CampaignTotals["recent"];
      }>(
        `{
          "raised": math::sum(*[_type == "donation" && campaign == $c && status == "succeeded"].amount),
          "refunded": math::sum(*[_type == "donation" && campaign == $c && status == "succeeded"].refunded),
          "donors": count(*[_type == "donation" && campaign == $c && status == "succeeded"]),
          "recent": *[_type == "donation" && campaign == $c && status == "succeeded" && refunded < amount]
            | order(createdAt desc)[0...$limit]{displayName, anonymous, amount, createdAt}
        }`,
        { c: campaign, limit },
      );
      return {
        raised: (r.raised ?? 0) - (r.refunded ?? 0),
        donors: r.donors,
        recent: r.recent,
      };
    },
    async saveSubscription(s) {
      const { id, ...fields } = s;
      await client.createOrReplace({
        _id: id,
        _type: "donationSubscription",
        ...fields,
      });
    },
    async getSubscription(subId) {
      const doc = await client.getDocument(`subscription.${subId}`);
      if (!doc) return null;
      return {
        ...(fields(doc) as unknown as Omit<SubscriptionRecord, "id">),
        id: doc._id,
      };
    },
    async getPaymentLink(campaign) {
      const doc = await client.getDocument(`paymentLink.${campaign}`);
      if (!doc) return null;
      return {
        ...(fields(doc) as unknown as Omit<CampaignPaymentLink, "id">),
        id: doc._id,
      };
    },
    async listPaymentLinks() {
      const docs = await client.fetch<Record<string, unknown>[]>(
        `*[_type == "campaignPaymentLink"]`,
      );
      return docs.map((doc) => ({
        ...(fields(doc) as unknown as Omit<CampaignPaymentLink, "id">),
        id: doc._id as string,
      }));
    },
    async savePaymentLink(l) {
      const { id, ...fields } = l;
      await client.createOrReplace({
        _id: id,
        _type: "campaignPaymentLink",
        ...fields,
      });
    },
    async campaignForPaymentLink(plink) {
      return client.fetch<string | null>(
        `*[_type == "campaignPaymentLink" && (paymentLinkId == $p || $p in history[].paymentLinkId)][0].campaign`,
        { p: plink },
      );
    },
  };
}

/* ------------------------------------------------------------------ */

let cached: Ledger | null | undefined;

const localLedgerPath = () =>
  process.env.DONATIONS_LEDGER_FILE ??
  path.join(process.cwd(), ".data", "donations.json");

/**
 * The configured ledger, or `null` when none is set up (then campaign
 * totals fall back to offline adjustments only).
 */
export function getLedger(): Ledger | null {
  if (cached !== undefined) return cached;
  const token = process.env.SANITY_DONATIONS_TOKEN;
  const fileOverride = process.env.DONATIONS_LEDGER === "file";
  if (fileOverride) {
    // Tests force the local file even when Sanity is configured, so test
    // gifts never reach the real ledger.
    cached = fileLedger(localLedgerPath());
  } else if (sanityConfigured && token) {
    cached = sanityLedger(
      createClient({
        projectId,
        dataset: process.env.SANITY_DONATIONS_DATASET ?? "donations",
        token,
        apiVersion,
        useCdn: false, // money: always read the live data
        perspective: "raw",
      }),
    );
  } else if (
    process.env.NODE_ENV !== "production" &&
    process.env.DONATIONS_LEDGER !== "off"
  ) {
    cached = fileLedger(localLedgerPath());
  } else {
    cached = null;
  }
  return cached;
}
