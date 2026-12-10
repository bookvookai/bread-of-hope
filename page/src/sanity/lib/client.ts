import { createClient } from "next-sanity";
import { apiVersion, dataset, projectId } from "../env";

/**
 * Read-only client for published website content. All of it is public, so
 * no token. (Donations use their own client: src/lib/donations/ledger.ts.)
 */
export const client = createClient({
  projectId: projectId || "unset",
  dataset,
  apiVersion,
  useCdn: false,
  perspective: "published",
});
