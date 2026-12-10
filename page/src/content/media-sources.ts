/**
 * Image files that live in the code rather than in Sanity, keyed by slot.
 *
 * Every photo the site shows comes from Sanity (the `image` on a MediaRef).
 * Only the logo stays here, with the brand files. A slot with no image and no
 * entry here renders a same-size branded placeholder (see /dev/components).
 */
export type MediaSource = {
  src: string;
  width: number;
  height: number;
};

export const mediaSources: Record<string, MediaSource> = {
  "site.logo.light": {
    src: "/images/logo/light.png",
    width: 1200,
    height: 710,
  },
  "site.logo.dark": { src: "/images/logo/dark.png", width: 1200, height: 497 },
};
