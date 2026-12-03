import { documents } from ".";
import type { MediaRefResolved } from "./schema";

const isMediaRef = (v: unknown): v is MediaRefResolved =>
  !!v &&
  typeof v === "object" &&
  typeof (v as MediaRefResolved).slot === "string" &&
  "alt" in v &&
  "aspect" in v;

/** Find every MediaRef in the content, with a human-readable owner ("programme:hopetour"). */
export function collectMediaRefs() {
  const found: { ref: MediaRefResolved; owner: string }[] = [];
  const visit = (value: unknown, owner: string) => {
    if (isMediaRef(value)) found.push({ ref: value, owner });
    else if (Array.isArray(value)) value.forEach((v) => visit(v, owner));
    else if (value && typeof value === "object")
      Object.values(value).forEach((v) => visit(v, owner));
  };
  for (const { type, id, doc } of documents())
    visit(doc, type === id ? type : `${type}:${id}`);
  return found;
}
