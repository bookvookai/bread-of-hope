/**
 * Sanity connection settings, shared by the content client (P8.4) and the
 * donations ledger. The project ID and dataset are public values (they
 * appear in every content request), so they're NEXT_PUBLIC_.
 */
export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? "";

/** Website content. Donations live in their own private dataset. */
export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET ?? "production";

/**
 * The Sanity API version: a date that pins the API's behaviour. Bump it
 * deliberately (and re-test) rather than following "today".
 */
export const apiVersion =
  process.env.NEXT_PUBLIC_SANITY_API_VERSION ?? "2026-12-01";

export const sanityConfigured = projectId !== "";
