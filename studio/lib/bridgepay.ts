/**
 * Mirrors page/src/lib/bridgepay.ts, so the Studio preview shows the widget
 * exactly as the website will. Keep the two in step.
 */
const HOSTS = new Set(['app.bridgepay.com.ng', 'bridgepay.com.ng', 'www.bridgepay.com.ng'])
const TOKEN = /^[A-Za-z0-9_-]{22}$/

/** The website's colours and corners as BridgePay style tokens. */
const THEME: Record<string, string> = {
  accent: 'd02b1a',
  bg: 'ffffff',
  text: '144047',
  muted: '55656a',
  track: 'f1f6f7',
  border: 'dde8ea',
  radius: '0',
  button_radius: 'full',
  font: 'manrope',
  button: 'donate',
}

/** The widget address for a pasted embed code, or null if it isn't BridgePay. */
export function bridgepayEmbedUrl(input: string | undefined, matchStyle: boolean): string | null {
  if (!input) return null
  const src = input.match(/src\s*=\s*["']([^"']+)["']/i)?.[1] ?? input.trim()
  let url: URL
  try {
    url = new URL(src)
  } catch {
    return null
  }
  if (url.protocol !== 'https:' || !HOSTS.has(url.hostname)) return null
  const token = url.pathname.match(/^\/pay\/([^/]+)(?:\/embed)?\/?$/)?.[1]
  if (!token || !TOKEN.test(token)) return null
  const embed = new URL(`${url.origin}/pay/${token}/embed`)
  if (matchStyle)
    for (const [key, value] of Object.entries(THEME)) embed.searchParams.set(key, value)
  return embed.toString()
}
