/**
 * BridgePay (naira giving). Spec: docs/PAY_LINKS_AND_WIDGET_GUIDE.md and
 * REBUILD-PLAN §9.7.
 *
 * Staff paste the widget's embed code from the BridgePay Business app into a
 * campaign. We never render that paste as HTML: we pull out the BridgePay
 * host and pay-link token, check both, and build the iframe ourselves, so a
 * bad or tampered paste can't put anything else on the page.
 */

/** Hosts BridgePay serves pay pages and widgets from (the app issues app.…). */
const HOSTS = new Set([
  "app.bridgepay.com.ng",
  "bridgepay.com.ng",
  "www.bridgepay.com.ng",
]);

/** 128-bit base64url token, as BridgePay issues them. */
const TOKEN = /^[A-Za-z0-9_-]{22}$/;

export type BridgepayLink = { origin: string; token: string };

/**
 * Host + token from an embed code (`<iframe src=".../pay/<token>/embed">`),
 * an embed URL or a pay link. `null` if it isn't a BridgePay link we
 * recognise. Any styling already on the pasted URL is dropped; the site adds
 * its own.
 */
export function parseBridgepay(
  input: string | undefined | null,
): BridgepayLink | null {
  if (!input) return null;
  const src = input.match(/src\s*=\s*["']([^"']+)["']/i)?.[1] ?? input.trim();
  let url: URL;
  try {
    url = new URL(src);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" || !HOSTS.has(url.hostname)) return null;
  const token = url.pathname.match(/^\/pay\/([^/]+)(?:\/embed)?\/?$/)?.[1];
  return token && TOKEN.test(token) ? { origin: url.origin, token } : null;
}

/** Public pay page (opens in a new tab; payment happens on BridgePay). */
export const bridgepayPayUrl = ({ origin, token }: BridgepayLink) =>
  `${origin}/pay/${token}`;

/** Widget URL, with optional style tokens (guide §8a). */
export const bridgepayEmbedUrl = (
  link: BridgepayLink,
  theme?: Record<string, string>,
) => {
  const url = new URL(`${bridgepayPayUrl(link)}/embed`);
  for (const [k, v] of Object.entries(theme ?? {})) url.searchParams.set(k, v);
  return url.toString();
};

/**
 * "Match widget with Bread of Hope style" (guide §8a): the site's design
 * tokens (src/app/globals.css) as BridgePay style tokens, used when the
 * campaign's `bridgepayMatchStyle` box is ticked in the Studio. The Studio's
 * preview keeps its own copy (studio/lib/bridgepay.ts): change both.
 */
export const bridgepayTheme = {
  accent: "d02b1a", // red-strong: button + progress bar (white text 5.2:1)
  bg: "ffffff",
  text: "144047", // pine
  muted: "55656a", // muted
  track: "f1f6f7", // mist
  border: "dde8ea", // line
  radius: "0", // square cards, like ours
  button_radius: "full", // pill buttons, like ours
  font: "manrope",
  button: "donate",
} as const satisfies Record<string, string>;
