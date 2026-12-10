import "server-only";
import { defineQuery } from "next-sanity";
import type { z } from "zod";
import { toMedia } from "../lib/image";
import { fetchSanity } from "../lib/live";
import { parse, youtubeIdFrom } from "./map";

/**
 * One loader for every Studio page and list, so they all behave the same.
 *
 * A Studio document is turned into the site's content shape here:
 * - photos (`contentImage`) become `MediaRef`s with their size and blur;
 * - references become the slug of the document they point to;
 * - slugs become plain strings, uploaded files their URL;
 * - YouTube links (`{ url, title }`, or `{ youtube, poster }`) become
 *   `{ youtubeId, title }`.
 * The result is then checked against the site's zod schema
 * (src/content/schema.ts).
 */

const DOC_QUERY = defineQuery(`*[_id == $id][0]`);
const TYPE_QUERY = defineQuery(`*[_type == $type] | order(_createdAt asc)`);
const LOOKUP_QUERY = defineQuery(`*[_id in $ids]{
  _id,
  "slug": slug.current,
  url,
  metadata{ lqip, dimensions{ width, height } }
}`);

type Obj = Record<string, unknown>;
type Lookup = Map<
  string,
  {
    slug?: string | null;
    url?: string | null;
    metadata?: {
      lqip?: string | null;
      dimensions?: { width?: number | null; height?: number | null } | null;
    } | null;
  }
>;

const isObj = (v: unknown): v is Obj =>
  !!v && typeof v === "object" && !Array.isArray(v);

function collectRefs(value: unknown, into: Set<string>) {
  if (Array.isArray(value)) value.forEach((v) => collectRefs(v, into));
  else if (isObj(value)) {
    if (typeof value._ref === "string") into.add(value._ref);
    Object.values(value).forEach((v) => collectRefs(v, into));
  }
}

const isImage = (o: Obj) =>
  o._type === "contentImage" ||
  (typeof o.alt === "string" && ("asset" in o || "slot" in o));

const isYoutube = (o: Obj) =>
  typeof o.url === "string" &&
  typeof o.title === "string" &&
  !!youtubeIdFrom(o.url);

function convert(value: unknown, refs: Lookup): unknown {
  if (Array.isArray(value))
    return value.map((v) => convert(v, refs)).filter((v) => v !== undefined);
  if (!isObj(value)) return value;

  if (isImage(value)) {
    const image = isObj(value.asset) ? value.asset : undefined;
    const ref = isObj(image?.asset) ? image.asset._ref : undefined;
    const meta = typeof ref === "string" ? refs.get(ref) : undefined;
    return toMedia({
      alt: value.alt as string,
      slot: value.slot as string | undefined,
      aspect: value.aspect as string | undefined,
      kind: value.kind as string | undefined,
      image: image
        ? {
            crop: image.crop as never,
            hotspot: image.hotspot as never,
            asset:
              typeof ref === "string"
                ? { _id: ref, metadata: meta?.metadata }
                : null,
          }
        : null,
    });
  }
  if (value._type === "slug") return value.current ?? undefined;
  if (typeof value._ref === "string") {
    const target = refs.get(value._ref);
    // A file asset → its URL; a document → its slug (gone → dropped).
    return value._ref.startsWith("file-")
      ? (target?.url ?? undefined)
      : (target?.slug ?? undefined);
  }
  if (value._type === "file" || (isObj(value.asset) && !("alt" in value))) {
    const asset = value.asset as Obj | undefined;
    const ref = typeof asset?._ref === "string" ? asset._ref : undefined;
    return ref ? (refs.get(ref)?.url ?? undefined) : undefined;
  }
  if (isObj(value.youtube)) {
    const { youtube, ...rest } = value;
    const youtubeId = youtubeIdFrom(youtube.url as string);
    if (!youtubeId) return undefined;
    return {
      ...(convert(rest, refs) as Obj),
      youtubeId,
      title: youtube.title,
    };
  }
  if (isYoutube(value))
    return {
      youtubeId: youtubeIdFrom(value.url as string),
      title: value.title,
    };

  const out: Obj = {};
  for (const [k, v] of Object.entries(value)) {
    const c = convert(v, refs);
    if (c !== undefined) out[k] = c;
  }
  return out;
}

/** Converts a raw Studio document (or list of them) to the site's shape. */
async function resolve(raw: unknown, tags: string[]) {
  const ids = new Set<string>();
  collectRefs(raw, ids);
  const looked = ids.size
    ? await fetchSanity({
        query: LOOKUP_QUERY,
        params: { ids: [...ids] },
        tags,
      })
    : [];
  const refs: Lookup = new Map((looked ?? []).map((d) => [d._id, d]));
  return convert(raw, refs);
}

/**
 * A fixed page (one document id), checked against its zod schema. The page
 * can't render without it, so a missing or invalid document is an error
 * (it fails the build, and shows in the server log).
 */
export async function loadDoc<T extends z.ZodType>(
  id: string,
  schema: T,
  tags: string[],
): Promise<z.output<T>> {
  const raw = await fetchSanity({ query: DOC_QUERY, params: { id }, tags });
  if (!raw)
    throw new Error(
      `Sanity document "${id}" isn't published. Publish it in the Studio.`,
    );
  const doc = parse(id, schema, await resolve(raw, tags));
  if (!doc)
    throw new Error(
      `Sanity document "${id}" doesn't match the site's schema (see the log above).`,
    );
  return doc;
}

/**
 * Every published document of a type. One that doesn't validate is skipped
 * (and logged) rather than hiding the rest. `adapt` reshapes a converted
 * document first, for the few fields the Studio stores differently.
 */
export async function loadDocs<T extends z.ZodType>(
  type: string,
  schema: T,
  tags: string[],
  adapt: (doc: Obj) => Obj = (d) => d,
): Promise<z.output<T>[]> {
  const raw = await fetchSanity({ query: TYPE_QUERY, params: { type }, tags });
  const docs = (await resolve(raw, tags)) as Obj[];
  return docs.flatMap((doc) => {
    const parsed = parse(
      `${type} ${String(doc.slug ?? doc._id)}`,
      schema,
      adapt(doc),
    );
    return parsed ? [parsed] : [];
  });
}
