import "server-only";
import { donationsConfig } from "./config";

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

/**
 * Verify a Turnstile token. Without a secret configured the check is skipped
 * in development but fails closed in production.
 */
export async function verifyTurnstile(token: string | null, ip?: string) {
  const secret = donationsConfig.turnstileSecret;
  if (!secret) return process.env.NODE_ENV !== "production";
  if (!token) return false;
  const body = new URLSearchParams({ secret, response: token });
  if (ip) body.set("remoteip", ip);
  try {
    const res = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      { method: "POST", body },
    );
    const json = (await res.json()) as { success?: boolean };
    return json.success === true;
  } catch {
    return false;
  }
}
