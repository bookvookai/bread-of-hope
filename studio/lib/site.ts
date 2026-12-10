/**
 * The website the Studio previews and links to. Set SANITY_STUDIO_SITE_URL
 * in studio/.env to point at a local site (http://localhost:3000).
 */
export const SITE_URL = (process.env.SANITY_STUDIO_SITE_URL || 'https://breadhopelife.org').replace(
  /\/+$/,
  '',
)
