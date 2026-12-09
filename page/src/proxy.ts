import { NextResponse, type NextRequest } from "next/server";
import { isKnownDynamicPath } from "@/lib/known-routes";
import { resolveDonatePlaceholder, resolveLegacyPath } from "@/lib/redirects";

/**
 * Runs before routing (Next 16 "proxy", formerly middleware).
 *
 * 1. Legacy WordPress URLs → one-hop 301 to the new page, or 410 Gone.
 * 2. Trailing slashes → 308 to the slash-less URL (we set
 *    `skipTrailingSlashRedirect` so legacy URLs like `/about/` resolve in a
 *    single hop instead of slash-redirect + legacy-redirect).
 *
 * 3. Unknown slugs on dynamic routes → 404 before rendering (streamed pages
 *    would otherwise start with a 200).
 *
 * Only `utm_*` query params survive a legacy redirect; WordPress params
 * (e.g. `?giveDonationFormInIframe=1`) are dropped.
 */
export function proxy(request: NextRequest) {
  const { pathname, search, searchParams } = request.nextUrl;

  // Until Phase 7: /donate → the campaign page or the /give grid (307, temporary).
  const donate = resolveDonatePlaceholder(pathname, searchParams);
  if (donate) return NextResponse.redirect(new URL(donate, request.url), 307);

  const hit = resolveLegacyPath(pathname);
  if (hit?.kind === "gone") {
    return new NextResponse(GONE_HTML, {
      status: 410,
      headers: {
        "content-type": "text/html; charset=utf-8",
        "x-robots-tag": "noindex",
      },
    });
  }
  if (hit?.kind === "redirect") {
    const url = new URL(hit.to, request.url);
    for (const [key, value] of searchParams)
      if (key.startsWith("utm_")) url.searchParams.append(key, value);
    return NextResponse.redirect(url, hit.permanent ? 301 : 302);
  }

  if (pathname.length > 1 && pathname.endsWith("/")) {
    const url = new URL(pathname.replace(/\/+$/, "") + search, request.url);
    return NextResponse.redirect(url, 308);
  }

  // Unknown slug on a dynamic route → real 404 (see src/lib/known-routes.ts).
  if (!isKnownDynamicPath(pathname)) {
    return NextResponse.rewrite(new URL("/_404", request.url), { status: 404 });
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    // Everything except Next internals and static assets (legacy .php/.xml paths still match).
    "/((?!_next/static|_next/image|favicon\.ico|icon|apple-icon|opengraph-image|.*\.(?:png|jpe?g|gif|svg|webp|avif|ico|css|js|map|woff2?|txt)$).*)",
  ],
};

const GONE_HTML = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Page removed | Bread of Hope</title><meta name="robots" content="noindex">
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#144047;color:#fff;font:16px/1.6 system-ui,sans-serif;padding:24px}
main{max-width:32rem}h1{font-size:2rem;line-height:1.1;margin:0 0 12px}a{color:#F0AB24;font-weight:700}</style></head>
<body><main><p>410 · Page removed</p><h1>This page is no longer available.</h1>
<p>It was part of our old website. Find what you need on the <a href="/">Bread of Hope homepage</a> or <a href="/contact">contact us</a>.</p></main></body></html>`;
