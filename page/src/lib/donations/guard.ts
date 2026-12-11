import "server-only";
import { siteUrl } from "@/lib/site";
import { donationsConfig } from "./config";
import { TURNSTILE_ACTION, TURNSTILE_TOKEN_MAX } from "./turnstile";

/**
 * Card-testing protection for checkout creation (§9.3): a per-IP rate limit
 * and Cloudflare Turnstile.
 *
 * The limiter is in memory, so it is per server instance. That's enough to
 * blunt a burst; Stripe Radar is the second line. Swap for Upstash (P5.1)
 * if the site runs on many instances and abuse is seen.
 */
const WINDOW_MS = 10 * 60_000;
const MAX_PER_WINDOW = 8;
const hits = new Map<string, number[]>();

export function rateLimited(key: string, now = Date.now()) {
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5_000) {
    for (const [k, v] of hits)
      if (v.every((t) => now - t >= WINDOW_MS)) hits.delete(k);
  }
  return recent.length > MAX_PER_WINDOW;
}

const SITEVERIFY = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const LOCAL = new Set(["localhost", "127.0.0.1"]);

/**
 * Hostnames a token may have been issued on: TURNSTILE_HOSTNAMES (comma
 * separated) or else the site's own host, with and without "www.". Local
 * hosts are never accepted in production.
 */
function allowedHostnames() {
  let list = (process.env.TURNSTILE_HOSTNAMES ?? "")
    .split(",")
    .map((h) => h.trim().toLowerCase())
    .filter(Boolean);
  if (!list.length) {
    const host = new URL(siteUrl).hostname.toLowerCase();
    list = [host, host.startsWith("www.") ? host.slice(4) : `www.${host}`];
  }
  if (process.env.NODE_ENV === "production")
    list = list.filter((h) => !LOCAL.has(h));
  return new Set(list);
}

/**
 * Verify a Turnstile token with Cloudflare (server to server). Accepted only
 * when Cloudflare says it's valid, it was issued for `action` (the donate
 * action unless given) and
 * on one of our hostnames. Anything else, including a network error or
 * timeout, fails closed. Without a secret configured the check is skipped in
 * development but fails closed in production.
 */
export async function verifyTurnstile(
  token: string | null,
  ip?: string,
  action: string = TURNSTILE_ACTION,
) {
  const secret = donationsConfig.turnstileSecret;
  if (!secret) return process.env.NODE_ENV !== "production";
  if (!token || token.length > TURNSTILE_TOKEN_MAX) return false;
  const hostnames = allowedHostnames();
  if (!hostnames.size) return false;

  const body = new URLSearchParams({ secret, response: token });
  if (ip && ip !== "unknown") body.set("remoteip", ip);
  try {
    const res = await fetch(SITEVERIFY, {
      method: "POST",
      body,
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) return false;
    const json = (await res.json()) as {
      success?: boolean;
      action?: string;
      hostname?: string;
      "error-codes"?: string[];
    };
    const ok =
      json.success === true &&
      json.action === action &&
      hostnames.has((json.hostname ?? "").toLowerCase());
    if (!ok)
      console.warn("Turnstile rejected", {
        errors: json["error-codes"],
        action: json.action,
        hostname: json.hostname,
      });
    return ok;
  } catch {
    return false;
  }
}
