/**
 * bun run content:check
 *
 * Checks the published Sanity content for problems the Studio can't catch:
 *   ✗ errors (exit 1): Lorem ipsum, example.com, WordPress upload URLs, theme
 *     placeholder text, icons the site can't draw, photos without alt text,
 *     live campaigns whose end date has passed, duplicate web addresses.
 *   ! warnings: impact numbers still to be confirmed, draft policy wording.
 *
 * Whether each document fits the site's content model is checked by
 * `next build` (every page loads and validates its documents).
 *
 * Set CONTENT_STRICT=1 (launch gate, P9) to turn warnings into errors.
 */
import { createClient } from "next-sanity";
import { iconNames } from "../src/components/ui/icon";
import { apiVersion, dataset, projectId } from "../src/sanity/env";

if (!projectId) {
  console.error("Sanity isn't set up (NEXT_PUBLIC_SANITY_PROJECT_ID).");
  process.exit(1);
}

const client = createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn: false,
  perspective: "published",
});

type Doc = Record<string, unknown> & { _id: string; _type: string };
const docs = await client.fetch<Doc[]>(
  `*[!(_type match "sanity.*") && !(_type match "system.*")]`,
);

const strict = process.env.CONTENT_STRICT === "1";
const errors: string[] = [];
const warnings: string[] = [];

const banned: [RegExp, string][] = [
  [/lorem ipsum|dolor sit amet|quis autem vel/i, "Lorem ipsum"],
  [/example\.(com|org)/i, "example.com placeholder"],
  [/wp-content\/uploads/i, "WordPress upload URL"],
  [/there are many variations of/i, "theme placeholder excerpt"],
  [/gaviaspreview/i, "theme vendor demo link"],
  [/501©\(3\)/, 'misprinted "501©(3)"'],
];
const knownIcons = new Set<string>(iconNames);

/** Visits every value, skipping Sanity's own keys (_id, _key, asset refs…). */
function walk(
  value: unknown,
  path: string,
  visit: (value: unknown, path: string, key: string) => void,
  key = "",
) {
  visit(value, path, key);
  if (Array.isArray(value))
    value.forEach((v, i) => walk(v, `${path}[${i}]`, visit, key));
  else if (value && typeof value === "object")
    for (const [k, v] of Object.entries(value))
      if (!k.startsWith("_")) walk(v, `${path}.${k}`, visit, k);
}

const nameOf = (d: Doc) =>
  `${d._type}:${(d.slug as { current?: string } | undefined)?.current ?? d._id}`;

for (const doc of docs) {
  walk(doc, nameOf(doc), (value, path, key) => {
    if (typeof value === "string") {
      for (const [re, label] of banned)
        if (re.test(value)) errors.push(`${path}: contains ${label}`);
      if (key === "icon" && value && !knownIcons.has(value))
        errors.push(`${path}: unknown icon "${value}"`);
    }
    const image = value as { _type?: string; alt?: string; asset?: unknown };
    if (
      image &&
      typeof image === "object" &&
      image._type === "contentImage" &&
      image.asset &&
      !image.alt?.trim()
    )
      errors.push(`${path}: photo has no alt text`);
  });
}

const today = new Date().toISOString().slice(0, 10);
for (const doc of docs) {
  if (doc._type === "impactStats")
    for (const s of (doc.stats as Record<string, unknown>[]) ?? [])
      if (s.unconfirmed)
        warnings.push(
          `impactStats "${String(s.label)}": value ${String(s.value)} still to be confirmed`,
        );
  if (doc._type === "legalPage" && doc.draft)
    warnings.push(`${nameOf(doc)}: placeholder wording (draft)`);
  if (
    doc._type === "campaign" &&
    doc.status === "active" &&
    typeof doc.endDate === "string" &&
    doc.endDate < today
  )
    errors.push(
      `${nameOf(doc)}: Live, but its end date ${doc.endDate} has passed`,
    );
}

// The same web address twice in one type.
const seen = new Map<string, string>();
for (const doc of docs) {
  const slug = (doc.slug as { current?: string } | undefined)?.current;
  if (!slug) continue;
  const key = `${doc._type}:${slug}`;
  if (seen.has(key)) errors.push(`${key}: used by two documents`);
  seen.set(key, doc._id);
}

console.log(`content:check — ${docs.length} published documents\n`);
if (warnings.length) {
  console.log(`! ${warnings.length} warning(s):`);
  for (const w of warnings) console.log(`  ! ${w}`);
  console.log();
}
if (errors.length) {
  console.log(`✗ ${errors.length} error(s):`);
  for (const e of errors) console.log(`  ✗ ${e}`);
}
if (errors.length || (strict && warnings.length)) process.exit(1);
console.log("✓ no errors");
