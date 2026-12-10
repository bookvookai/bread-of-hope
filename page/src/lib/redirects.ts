/**
 * Legacy-URL resolution used by src/proxy.ts.
 *
 * The list lives in src/content/redirects.ts; the e2e redirect test
 * checks it.
 */
import { legacyCampaignSlugs, redirects } from "@/content/redirects";

export type RedirectHit =
  { kind: "redirect"; to: string; permanent: boolean } | { kind: "gone" };

type Rule = { from: string; to: string; permanent: boolean; gone: boolean };

const normalize = (path: string) => {
  const lower = path.toLowerCase();
  return lower.length > 1 ? lower.replace(/\/+$/, "") : lower;
};

function buildRules(): Rule[] {
  const rules: Rule[] = redirects.map((r) => ({
    from: normalize(r.from),
    to: r.to,
    permanent: r.permanent ?? true,
    gone: r.gone ?? false,
  }));
  const add = (from: string, to: string) =>
    rules.push({ from: normalize(from), to, permanent: true, gone: false });

  for (const [legacy, slug] of Object.entries(legacyCampaignSlugs)) {
    add(`/donations/${legacy}`, `/campaigns/${slug}`);
    add(`/give/${legacy}`, `/campaigns/${slug}`); // GiveWP iframe form endpoint
  }
  return rules;
}

const rules = buildRules();
const exact = new Map(
  rules.filter((r) => !r.from.endsWith("*")).map((r) => [r.from, r]),
);
// Longest prefix wins, so specific wildcards beat general ones.
const wildcards = rules
  .filter((r) => r.from.endsWith("*"))
  .map((r) => ({
    rule: r,
    prefix: r.from.endsWith("/*")
      ? r.from.slice(0, -1) /* keep the slash: below only */
      : r.from.slice(0, -1),
  }))
  .sort((a, b) => b.prefix.length - a.prefix.length);

function toHit(rule: Rule): RedirectHit {
  return rule.gone
    ? { kind: "gone" }
    : { kind: "redirect", to: rule.to, permanent: rule.permanent };
}

/** Resolve a request path against the legacy rules. `null` = not a legacy URL. */
export function resolveLegacyPath(pathname: string): RedirectHit | null {
  const path = normalize(pathname);
  const hit = exact.get(path);
  if (hit) return toHit(hit);
  for (const { rule, prefix } of wildcards)
    if (path.startsWith(prefix)) return toHit(rule);
  return null;
}

/** All rules (for tests/scripts). */
export const legacyRules = rules;
