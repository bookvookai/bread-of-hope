import { ArrowRight, Compass } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/layout/container";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
};

const suggestions = [
  {
    label: "Our programs",
    href: "/programs",
    text: "Food, education, healthcare, skills and missions.",
  },
  {
    label: "Ways to give",
    href: "/give",
    text: "Campaigns, monthly giving and other ways to help.",
  },
  {
    label: "Get involved",
    href: "/get-involved/volunteer",
    text: "Volunteer, partner with us or join the team.",
  },
  { label: "News", href: "/news", text: "Stories and updates from the field." },
];

/**
 * Global 404. Rendered outside the (site) layout, so it brings the header and
 * footer itself. Old WordPress URLs never reach here: src/proxy.ts redirects them.
 */
export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main
        id="main"
        className="relative isolate flex-1 overflow-hidden bg-mist"
      >
        {/* Decorative oversized "404", drawn as SVG so it isn't treated as text. */}
        <svg
          aria-hidden="true"
          viewBox="0 0 600 260"
          className="pointer-events-none absolute -top-10 -right-24 -z-10 w-[min(110vw,52rem)] fill-white select-none"
        >
          <text
            x="0"
            y="230"
            className="font-display"
            fontSize="300"
            fontWeight="800"
            letterSpacing="-12"
          >
            404
          </text>
        </svg>
        <Container className="flex flex-col gap-12 py-20 md:py-28">
          <div className="flex max-w-2xl flex-col gap-6">
            <p className="inline-flex items-center gap-3 font-display text-eyebrow font-bold text-teal-strong uppercase">
              <Compass aria-hidden="true" className="size-4 text-red" />
              Error 404
            </p>
            <h1 className="text-h1 font-extrabold">
              We couldn’t find that page.
            </h1>
            <p className="text-lead text-muted">
              It may have moved when we rebuilt our website, or the link may be
              mistyped. Here are some places to continue. Every one of them
              helps a child.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button href="/" variant="dark" arrow>
                Back to home
              </Button>
              <Button href="/donate" variant="donate">
                Donate
              </Button>
            </div>
          </div>

          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {suggestions.map((s) => (
              <li key={s.href}>
                <Link
                  href={s.href}
                  className="group flex h-full flex-col gap-2 border-b-4 border-transparent bg-white p-6 shadow-card transition-[box-shadow,border-color,translate] duration-300 hover:-translate-y-1 hover:border-red hover:shadow-lift"
                >
                  <span className="flex items-center justify-between font-display text-lg font-extrabold text-ink">
                    {s.label}
                    <ArrowRight
                      aria-hidden="true"
                      className="size-5 text-red transition-transform duration-300 ease-out-expo group-hover:translate-x-1"
                    />
                  </span>
                  <span className="text-sm text-muted">{s.text}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </main>
      <SiteFooter />
    </>
  );
}
