import { Quote } from "lucide-react";
import Link from "next/link";
import type { Block, RichText as RichTextValue } from "@/content/schema";
import { cn } from "@/lib/utils";

/**
 * Renders Portable Text–compatible blocks (see src/content/rich.ts).
 * Phase 8 can swap this for @portabletext/react with the same output.
 */
export function RichText({
  value,
  className,
  invert = false,
  anchors = false,
}: {
  value: RichTextValue;
  className?: string;
  invert?: boolean;
  /** Give each h2 an id (from its text) so a contents list can link to it. */
  anchors?: boolean;
}) {
  const groups: { list?: "bullet" | "number"; blocks: Block[] }[] = [];
  for (const block of value) {
    const last = groups.at(-1);
    if (block.listItem && last?.list === block.listItem)
      last.blocks.push(block);
    else groups.push({ list: block.listItem, blocks: [block] });
  }

  return (
    <div
      className={cn(
        "flex flex-col gap-5 text-[1.0625rem] leading-relaxed",
        invert ? "text-white/85" : "text-body",
        className,
      )}
    >
      {groups.map((group, gi) => {
        if (group.list) {
          const List = group.list === "number" ? "ol" : "ul";
          return (
            <List
              key={gi}
              className={cn(
                "flex flex-col gap-2 pl-6",
                group.list === "number" ? "list-decimal" : "list-disc",
                invert ? "marker:text-amber" : "marker:text-red",
              )}
            >
              {group.blocks.map((b) => (
                <li key={b._key} className="pl-1">
                  <Spans block={b} invert={invert} />
                </li>
              ))}
            </List>
          );
        }
        const b = group.blocks[0]!;
        switch (b.style) {
          case "h2":
            return (
              <h2
                key={b._key}
                id={anchors ? headingId(b) : undefined}
                className={cn(
                  "mt-6 text-h3 font-extrabold",
                  anchors && "scroll-mt-28",
                )}
              >
                <Spans block={b} invert={invert} />
              </h2>
            );
          case "h3":
          case "h4":
            return (
              <h3 key={b._key} className="mt-4 font-display text-xl font-bold">
                <Spans block={b} invert={invert} />
              </h3>
            );
          case "blockquote":
            return (
              // The original's boxed quote: a tinted panel, red rule, big mark.
              <blockquote
                key={b._key}
                className={cn(
                  "my-2 border-l-4 px-7 py-6 font-display text-xl leading-relaxed font-semibold italic",
                  invert
                    ? "border-amber bg-white/10 text-white"
                    : "border-red bg-mist text-pine",
                )}
              >
                <Quote
                  aria-hidden="true"
                  className={cn(
                    "mb-3 size-8 rotate-180 fill-current",
                    invert ? "text-amber" : "text-red",
                  )}
                  strokeWidth={0}
                />
                <Spans block={b} invert={invert} />
              </blockquote>
            );
          default:
            return (
              <p key={b._key}>
                <Spans block={b} invert={invert} />
              </p>
            );
        }
      })}
    </div>
  );
}

/** Anchor id for a heading block, from its text ("Who we are" ➜ "who-we-are"). */
export function headingId(block: Block) {
  return block.children
    .map((c) => c.text)
    .join("")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function Spans({ block, invert }: { block: Block; invert: boolean }) {
  return block.children.map((span) => {
    let node: React.ReactNode = span.text;
    const marks = span.marks ?? [];
    if (marks.includes("strong"))
      node = (
        <strong className={invert ? "text-white" : "text-ink"}>{node}</strong>
      );
    if (marks.includes("em")) node = <em>{node}</em>;
    const linkDef = block.markDefs?.find((d) => marks.includes(d._key));
    if (linkDef) {
      const external = /^https?:\/\//.test(linkDef.href);
      const cls = cn(
        "font-semibold underline decoration-2 underline-offset-4 transition-colors",
        invert
          ? "text-amber hover:text-white"
          : "text-teal-strong decoration-teal/40 hover:decoration-teal-strong",
      );
      node = external ? (
        <a
          href={linkDef.href}
          className={cls}
          target="_blank"
          rel="noopener noreferrer"
        >
          {node}
        </a>
      ) : (
        <Link href={linkDef.href} className={cls}>
          {node}
        </Link>
      );
    }
    return <span key={span._key}>{node}</span>;
  });
}
