import { ArrowRight, FileText, FileWarning, Mail } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/layout/page-hero";
import { Section } from "@/components/layout/section";
import { PageTransition } from "@/components/motion/page-transition";
import { headingId, RichText } from "@/components/ui/rich-text";
import { getLegalPage, getPage } from "@/lib/content/site";
import { cn, formatDate } from "@/lib/utils";

const LEGAL = [
  { slug: "privacy", label: "Privacy Policy" },
  { slug: "terms", label: "Terms of Use" },
  { slug: "donation-policy", label: "Donation Policy" },
];

/**
 * Shared template for /privacy, /terms and /donation-policy (new pages; the
 * original site has none). The same photo banner as every other page, the
 * text beside a contents list that stays in view, and links between the
 * three legal pages.
 */
export async function LegalDocument({ slug }: { slug: string }) {
  const [page, contact] = await Promise.all([
    getLegalPage(slug),
    getPage("contact"),
  ]);
  if (!page) notFound();

  const headings = page.body
    .filter((b) => b.style === "h2")
    .map((b) => ({
      id: headingId(b),
      text: b.children.map((c) => c.text).join(""),
    }));

  return (
    <PageTransition>
      <main>
        <PageHero
          title={page.title}
          intro={<p>Last updated {formatDate(page.lastUpdated)}</p>}
          image={contact.hero.image}
          breadcrumb={[{ label: "Home", href: "/" }, { label: page.title }]}
        />
        <Section space="md">
          <div className="grid gap-12 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-16">
            <aside className="flex flex-col gap-8 lg:sticky lg:top-28 lg:self-start">
              {headings.length > 0 && (
                <nav aria-label="On this page" className="bg-mist p-7">
                  <h2 className="mb-4 font-display text-sm font-bold tracking-[0.14em] text-pine uppercase after:mt-3 after:block after:h-0.5 after:w-8 after:bg-red">
                    On this page
                  </h2>
                  <ol className="flex flex-col">
                    {headings.map((h, i) => (
                      <li key={h.id}>
                        <a
                          href={`#${h.id}`}
                          className="group/toc flex gap-3 py-1.5 text-sm text-muted transition-colors hover:text-red-strong"
                        >
                          <span className="w-5 shrink-0 font-semibold text-red-strong tabular-nums">
                            {String(i + 1).padStart(2, "0")}
                          </span>
                          <span className="transition-transform duration-300 group-hover/toc:translate-x-1">
                            {h.text}
                          </span>
                        </a>
                      </li>
                    ))}
                  </ol>
                </nav>
              )}
              <nav aria-label="Legal pages" className="flex flex-col">
                {LEGAL.map((l) => {
                  const current = l.slug === slug;
                  return (
                    <Link
                      key={l.slug}
                      href={`/${l.slug}`}
                      aria-current={current ? "page" : undefined}
                      className={cn(
                        "flex items-center justify-between gap-3 border-b border-line px-1 py-3 text-sm font-semibold transition-colors",
                        current
                          ? "text-red-strong"
                          : "text-pine hover:text-red-strong",
                      )}
                    >
                      <span className="flex items-center gap-2">
                        <FileText
                          aria-hidden="true"
                          className="size-4 text-red"
                        />
                        {l.label}
                      </span>
                      {!current && (
                        <ArrowRight aria-hidden="true" className="size-4" />
                      )}
                    </Link>
                  );
                })}
              </nav>
            </aside>

            <div className="max-w-3xl min-w-0">
              {page.draft && (
                <div
                  role="note"
                  className="mb-10 flex gap-4 border-l-4 border-amber bg-amber-soft p-5 text-ink"
                >
                  <FileWarning
                    aria-hidden="true"
                    className="mt-0.5 size-5 shrink-0 text-red-strong"
                  />
                  <p>
                    <strong>Draft, not for launch.</strong> This is working text
                    for review. Final wording will be supplied or approved by
                    Bread of Hope or its legal counsel before the site goes
                    live.
                  </p>
                </div>
              )}
              <RichText value={page.body} anchors />
              <div className="mt-12 flex flex-col gap-4 bg-red-strong p-7 text-white sm:flex-row sm:items-center sm:justify-between">
                <p className="font-display text-lg font-bold">
                  Still have a question?
                </p>
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 font-semibold underline-offset-4 hover:underline"
                >
                  <Mail aria-hidden="true" className="size-4" />
                  Contact us
                </Link>
              </div>
            </div>
          </div>
        </Section>
      </main>
    </PageTransition>
  );
}

/** Metadata for a legal page (drafts stay out of search results). */
export async function legalMetadata(slug: string) {
  const page = await getLegalPage(slug);
  return {
    title: page?.title ?? "Legal",
    description: page ? `${page.title} for Bread of Hope.` : undefined,
    alternates: { canonical: `/${slug}` },
    robots: page?.draft ? { index: false, follow: true } : undefined,
  };
}
