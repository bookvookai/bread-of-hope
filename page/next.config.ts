import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

/**
 * Content Security Policy (P7.8). Static, without nonces: nonce CSP needs
 * every page rendered per request, which Cache Components' static shells
 * rule out (docs: guides/content-security-policy "Without Nonces").
 *
 * Payments use Stripe's hosted Checkout (a full-page redirect), so no
 * Stripe.js loads anywhere on the site. Allowed third parties:
 * - frames: BridgePay widget, YouTube (privacy mode), Google Maps, Turnstile
 * - script/connect: Cloudflare Turnstile (donate form only)
 * - connect: Sanity's live content API (<SanityLive />, Phase 8)
 */
const sanityProject = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const sanityLive = sanityProject
  ? ` https://${sanityProject}.api.sanity.io wss://${sanityProject}.api.sanity.io`
  : "";
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} https://challenges.cloudflare.com`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  "media-src 'self' https:",
  `connect-src 'self' https://challenges.cloudflare.com${sanityLive}${isDev ? " ws: wss:" : ""}`,
  "frame-src 'self' https://app.bridgepay.com.ng https://bridgepay.com.ng https://www.youtube-nocookie.com https://www.youtube.com https://maps.google.com https://www.google.com https://challenges.cloudflare.com",
  // Without JS the donate form posts natively and is redirected to Checkout.
  "form-action 'self' https://checkout.stripe.com",
  "frame-ancestors 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=()",
  },
];

const nextConfig: NextConfig = {
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  // Trailing slashes are handled in src/proxy.ts so legacy WordPress URLs
  // (which all end in "/") redirect in one hop.
  skipTrailingSlashRedirect: true,
  images: {
    // Required since Next 16: allowlist of quality values.
    qualities: [75],
    formats: ["image/avif", "image/webp"],
    // Photos from the Studio (Phase 8). Next resizes them like local files.
    remotePatterns: [{ protocol: "https", hostname: "cdn.sanity.io" }],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
