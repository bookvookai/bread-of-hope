/**
 * Real image files, keyed by media slot id.
 *
 * Every image on the site is a `MediaRef` (slot + alt + aspect) defined with
 * its content. Until a slot has an entry here, it renders a branded
 * placeholder of the same size, so adding an asset never shifts layout.
 *
 * To add an asset:
 *   1. Strip EXIF/GPS (safeguarding) and export at ≥ the slot's `minWidth`.
 *   2. Save to /public/images/<slot with dots → slashes>.<ext>
 *      e.g. programme.hopetour.hero → /public/images/programme/hopetour/hero.jpg
 *   3. Add an entry below. Run `bun run assets:list` to update docs/ASSETS-NEEDED.md.
 *
 * Phase 8 replaces this file with Sanity image assets.
 */
export type MediaSource = {
  src: string;
  width: number;
  height: number;
  credit?: string;
  /** Consent for identifiable children confirmed (§10 Q7). */
  consent?: boolean;
};

export const mediaSources: Record<string, MediaSource> = {
  // "programme.hopetour.hero": { src: "/images/programme/hopetour/hero.jpg", width: 2400, height: 1350, consent: true },
};
