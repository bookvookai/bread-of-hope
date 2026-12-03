/**
 * Tiny builder for Portable Text–compatible rich text, so content files stay
 * readable. Output matches Sanity's block shape, so Phase 8 can import it as-is.
 *
 *   body: rich(
 *     h2("How we help"),
 *     p("We serve children in ", a("Makoko", "https://…"), ", Lagos."),
 *     ul("Hygiene kits", "School supplies"),
 *   )
 *
 * Inline marks: `strong("…")`, `em("…")`, `a("text", href)`.
 */
import type { Block, RichText } from "./schema";

type Inline = string | InlineNode;
type InlineNode = { text: string; marks: string[]; href?: string };

type Draft = Omit<Block, "_key" | "children" | "markDefs"> & {
  inlines: Inline[];
};

export const strong = (text: string): InlineNode => ({
  text,
  marks: ["strong"],
});
export const em = (text: string): InlineNode => ({ text, marks: ["em"] });
export const a = (text: string, href: string): InlineNode => ({
  text,
  marks: [],
  href,
});

const block = (
  style: Block["style"],
  inlines: Inline[],
  listItem?: "bullet" | "number",
): Draft => ({
  _type: "block",
  style,
  ...(listItem ? { listItem, level: 1 } : {}),
  inlines,
});

export const p = (...inlines: Inline[]) => block("normal", inlines);
export const h2 = (...inlines: Inline[]) => block("h2", inlines);
export const h3 = (...inlines: Inline[]) => block("h3", inlines);
export const quote = (...inlines: Inline[]) => block("blockquote", inlines);
export const ul = (...items: (Inline | Inline[])[]): Draft[] =>
  items.map((i) => block("normal", Array.isArray(i) ? i : [i], "bullet"));
export const ol = (...items: (Inline | Inline[])[]): Draft[] =>
  items.map((i) => block("normal", Array.isArray(i) ? i : [i], "number"));

/** Assemble drafts into keyed blocks. Keys are deterministic (index-based). */
export function rich(...drafts: (Draft | Draft[])[]): RichText {
  return drafts.flat().map((d, bi) => {
    const markDefs: Block["markDefs"] = [];
    const children = d.inlines.map((inline, si) => {
      const node: InlineNode =
        typeof inline === "string" ? { text: inline, marks: [] } : inline;
      const marks = [...node.marks];
      if (node.href) {
        const key = `l${bi}-${si}`;
        markDefs!.push({ _type: "link", _key: key, href: node.href });
        marks.push(key);
      }
      return {
        _type: "span" as const,
        _key: `s${bi}-${si}`,
        text: node.text,
        marks,
      };
    });
    const { inlines: _ignored, ...rest } = d;
    void _ignored;
    return { ...rest, _key: `b${bi}`, children, markDefs };
  });
}

/** Plain-text projection (for excerpts, meta descriptions, search). */
export function toPlainText(blocks: RichText): string {
  return blocks.map((b) => b.children.map((c) => c.text).join("")).join("\n\n");
}
