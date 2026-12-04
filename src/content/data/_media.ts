/**
 * Small MediaRef builders so the data files stay readable.
 * Sizes follow the content brief: heroes 16/9 @2000, cards 3/2 @1200,
 * people 4/5 @800, logos 3/2 @600.
 */
import type { MediaRef } from "../schema";

export const heroImg = (
  slot: string,
  alt: string,
  brief?: string,
): MediaRef => ({
  slot,
  alt,
  aspect: "16/9",
  kind: "photo",
  minWidth: 2000,
  ...(brief ? { brief } : {}),
});

export const cardImg = (
  slot: string,
  alt: string,
  brief?: string,
  aspect: "3/2" | "4/3" | "4/5" = "3/2",
): MediaRef => ({
  slot,
  alt,
  aspect,
  kind: "photo",
  minWidth: 1200,
  ...(brief ? { brief } : {}),
});

export const personImg = (slug: string, name: string): MediaRef => ({
  slot: `person.${slug}`,
  alt: `Portrait of ${name}`,
  aspect: "4/5",
  kind: "person",
  minWidth: 800,
  brief:
    "Head-and-shoulders portrait, natural light, plain or softly blurred background.",
});

export const logoImg = (slot: string, alt: string): MediaRef => ({
  slot,
  alt,
  aspect: "3/2",
  kind: "logo",
  minWidth: 600,
  brief: "Vector (SVG) or transparent PNG of the official logo.",
});
