/** Canonical site URL (no trailing slash). */
export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
).replace(/\/$/, "");

/** Internal routes like /dev/components: on in `next dev`, or when SHOW_DEV_ROUTES=1. */
export const showDevRoutes =
  process.env.NODE_ENV !== "production" || process.env.SHOW_DEV_ROUTES === "1";
