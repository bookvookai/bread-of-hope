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
 * Photos imported from the old site live in media-sources.generated.ts
 * (scripts/import-legacy-images.mjs); anything added to `supplied` wins.
 *
 * Phase 8 replaces this file with Sanity image assets.
 */
import { legacyMediaSources } from "./media-sources.generated";

export type MediaSource = {
  src: string;
  width: number;
  height: number;
  credit?: string;
  /** Consent for identifiable children confirmed (§10 Q7). */
  consent?: boolean;
  /**
   * Where the file came from: "live" (same place on the old site), "pick"
   * (old-site photo chosen for this slot), "stock" (stock photo the old site
   * used), "check" (old-site photo whose origin/consent needs confirming),
   * "supplied" (provided by Bread of Hope for the new site).
   */
  origin?: "live" | "pick" | "stock" | "check" | "supplied";
};

/** Files supplied for the new site. These override the imported legacy photos. */
const supplied: Record<string, MediaSource> = {
  // About collage: the live site shows the theme's demo stock photo here, so use a real one.
  "page.about.collage": {
    src: "/images/legacy/2021-04-img-6217.jpg",
    width: 2400,
    height: 1600,
    credit:
      "Existing breadhopelife.org photo (chosen for this slot; swap if preferred)",
    origin: "pick",
  },
  // Give page: the live hero and collage are theme demo stock, so use real photos.
  "page.give.hero": {
    src: "/images/legacy/2021-04-img-8603-copy-scaled.jpg",
    width: 2400,
    height: 1600,
    credit:
      "Existing breadhopelife.org photo (chosen for this slot; swap if preferred)",
    origin: "pick",
  },
  "page.give.collage": {
    src: "/images/legacy/2021-04-img-20221113-wa0021.jpg",
    width: 1080,
    height: 726,
    credit:
      "Existing breadhopelife.org photo (chosen for this slot; swap if preferred)",
    origin: "pick",
  },
  "page.give.square": {
    src: "/images/legacy/2024-04-img-20221007-wa0015.jpg",
    width: 1024,
    height: 768,
    credit:
      "Existing breadhopelife.org photo (chosen for this slot; swap if preferred)",
    origin: "pick",
  },
  // "programme.hope-tour.hero": { src: "/images/programme/hope-tour/hero.jpg", width: 2400, height: 1350, consent: true, origin: "supplied" },
};

export const mediaSources: Record<string, MediaSource> = {
  ...legacyMediaSources,
  ...supplied,
};
