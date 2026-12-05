/**
 * bun run content:check
 *
 * Validates all local content against the zod schemas (import throws on
 * invalid data), then scans for problems the schema can't express:
 *   ✗ errors (exit 1): Lorem ipsum, example.com, WordPress upload URLs, theme
 *     placeholder text, empty alt text on non-decorative images, active
 *     campaigns whose endDate has passed, broken internal references.
 *   ! warnings: values awaiting the client (todos / unconfirmed stats),
 *     draft legal pages, missing image files (placeholders).
 *
 * Set CONTENT_STRICT=1 (launch gate, P9) to turn warnings into errors.
 */
import { collections, documents } from "../src/content";
import { mediaSources } from "../src/content/media-sources";
import { collectMediaRefs } from "../src/content/walk";
import { iconNames } from "../src/components/ui/icon";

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

function walkStrings(
  value: unknown,
  path: string,
  visit: (s: string, path: string) => void,
) {
  if (typeof value === "string") visit(value, path);
  else if (Array.isArray(value))
    value.forEach((v, i) => walkStrings(v, `${path}[${i}]`, visit));
  else if (value && typeof value === "object")
    for (const [k, v] of Object.entries(value))
      walkStrings(v, `${path}.${k}`, visit);
}

for (const { type, id, doc } of documents()) {
  const where = `${type}:${id}`;

  walkStrings(doc, where, (s, path) => {
    for (const [re, label] of banned)
      if (re.test(s)) errors.push(`${path}: contains ${label}`);
  });

  const todos =
    (doc as { todos?: { field: string; note: string }[] }).todos ?? [];
  for (const t of todos)
    warnings.push(`${where}.${t.field}: TODO(client) ${t.note}`);
}

// Icons referenced by content must exist in the icon registry.
const knownIcons = new Set<string>(iconNames);
for (const { type, id, doc } of documents()) {
  walkStrings(doc, `${type}:${id}`, (value, path) => {
    if (/\.icon$/.test(path) && !knownIcons.has(value)) {
      errors.push(
        `${path}: unknown icon "${value}" (add it to src/components/ui/icon.tsx)`,
      );
    }
  });
}

// Images
const refs = collectMediaRefs();
let missing = 0;
for (const { ref, owner } of refs) {
  if (!ref.alt.trim() && ref.kind !== "logo")
    errors.push(`${owner}: image ${ref.slot} has empty alt text`);
  if (!mediaSources[ref.slot]) missing++;
}
if (missing)
  warnings.push(
    `${missing} of ${refs.length} image slots still use placeholders (bun run assets:list)`,
  );

// Images that are stock photos or still need origin/consent confirmed.
const flagged = [...new Set(refs.map((r) => r.ref.slot))].filter((slot) =>
  ["stock", "check"].includes(mediaSources[slot]?.origin ?? ""),
);
if (flagged.length)
  warnings.push(
    `${flagged.length} images are stock photos or need origin/consent confirmed: ${flagged.join(", ")}`,
  );

// Stats
for (const s of collections.impactStats.stats)
  if (s.unconfirmed)
    warnings.push(
      `impactStats.${s.key}: unconfirmed value ${s.value} (${s.sourceNote})`,
    );

// Legal
for (const l of collections.legalPages)
  if (l.draft) warnings.push(`legalPage:${l.slug}: placeholder copy (draft)`);

// Campaign dates
const today = new Date().toISOString().slice(0, 10);
for (const c of collections.campaigns)
  if (c.status === "active" && c.endDate && c.endDate < today)
    errors.push(
      `campaign:${c.slug}: status "active" but endDate ${c.endDate} has passed`,
    );

// References
const programmeSlugs = new Set(collections.programmes.map((p) => p.slug));
const campaignSlugs = new Set(collections.campaigns.map((c) => c.slug));
const personSlugs = new Set(collections.people.map((p) => p.slug));
const categorySlugs = new Set(
  collections.programmeCategories.map((c) => c.slug),
);
const postCategorySlugs = new Set(
  collections.postCategories.map((c) => c.slug),
);
const ref = (ok: boolean, msg: string) => ok || errors.push(msg);
for (const p of collections.programmes) {
  p.categories.forEach((c) =>
    ref(categorySlugs.has(c), `programme:${p.slug}: unknown category "${c}"`),
  );
  p.relatedCampaigns.forEach((c) =>
    ref(campaignSlugs.has(c), `programme:${p.slug}: unknown campaign "${c}"`),
  );
}
for (const c of collections.campaigns)
  if (c.programme)
    ref(
      programmeSlugs.has(c.programme),
      `campaign:${c.slug}: unknown programme "${c.programme}"`,
    );
for (const p of collections.posts) {
  p.categories.forEach((c) =>
    ref(postCategorySlugs.has(c), `post:${p.slug}: unknown category "${c}"`),
  );
  if (p.author)
    ref(
      personSlugs.has(p.author),
      `post:${p.slug}: unknown author "${p.author}"`,
    );
  p.relatedProgrammes.forEach((s) =>
    ref(programmeSlugs.has(s), `post:${p.slug}: unknown programme "${s}"`),
  );
}
for (const e of collections.events)
  if (e.relatedProgramme)
    ref(
      programmeSlugs.has(e.relatedProgramme),
      `event:${e.slug}: unknown programme "${e.relatedProgramme}"`,
    );
for (const t of collections.testimonials)
  if (t.person)
    ref(
      personSlugs.has(t.person),
      `testimonial:${t.id}: unknown person "${t.person}"`,
    );
  else if (!t.name)
    errors.push(`testimonial:${t.id}: needs a person or a name`);

// Duplicate slugs / ids
for (const [type, list] of Object.entries(collections)) {
  if (!Array.isArray(list)) continue;
  const seen = new Set<string>();
  for (const item of list as { slug?: string; id?: string }[]) {
    const key = item.slug ?? item.id;
    if (!key) continue;
    if (seen.has(key)) errors.push(`${type}: duplicate "${key}"`);
    seen.add(key);
  }
}

// Report
const count = Object.values(collections).reduce(
  (n, v) => n + (Array.isArray(v) ? v.length : 1),
  0,
);
console.log(`content:check — ${count} documents, ${refs.length} image slots\n`);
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
console.log(errors.length ? "" : "✓ no errors");
