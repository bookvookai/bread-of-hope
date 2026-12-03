/**
 * Motion tokens. Mirrors the CSS custom properties in globals.css.
 * Budget: one entrance animation per section, transform/opacity only,
 * nothing that delays reading. Reduced motion is handled globally by
 * <MotionProvider reducedMotion="user">.
 */
export const ease = {
  outExpo: [0.16, 1, 0.3, 1],
  inOutQuart: [0.76, 0, 0.24, 1],
  spring: [0.34, 1.56, 0.64, 1],
} as const;

export const duration = {
  fast: 0.18,
  base: 0.45,
  slow: 0.8,
} as const;

/** Distance (px) elements travel when revealing. Small on purpose. */
export const revealOffset = 24;

/** Viewport trigger: start when ~15% of the element is visible, once. */
export const inViewOptions = { once: true, amount: 0.15 } as const;
