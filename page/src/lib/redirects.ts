/**
 * Legacy-URL resolution used by src/proxy.ts.
 *
 * Imports the raw data files (not the validated content index) so the proxy
 * bundle stays small; `content:check` and the e2e redirect test validate it.
 */
import { campaigns } from "@/content/data/campaigns";
import { events } from "@/content/data/events";
import { posts } from "@/content/data/posts";
import { redirects } from "@/content/data/redirects";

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

  for (const c of campaigns) {
    const target = `/campaigns/${c.slug}`;
    for (const legacy of new Set(
      [c.legacySlug, c.slug].filter(Boolean) as string[],
    )) {
      add(`/donations/${legacy}`, target);
      add(`/give/${legacy}`, target); // GiveWP iframe form endpoint
    }
  }
  for (const e of events) {
    if (e.legacySlug) add(`/event/${e.legacySlug}`, `/events/${e.slug}`);
  }
  for (const p of posts) {
    if (p.legacyPath) add(p.legacyPath, `/news/${p.slug}`);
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

/**
 * TEMPORARY until Phase 7 builds the donate form: `/donate` (used by every
 * Donate button and the home quick-donate) goes to the chosen campaign's
 * page, or to the campaign grid on /give. Delete when /donate exists.
 */
export function resolveDonatePlaceholder(
  pathname: string,
  searchParams: URLSearchParams,
): string | null {
  if (normalize(pathname) !== "/donate") return null;
  const slug = searchParams.get("campaign");
  const campaign = slug
    ? campaigns.find((c) => c.slug === slug && c.status === "active")
    : undefined;
  return campaign ? `/campaigns/${campaign.slug}` : "/give#causes";
}
