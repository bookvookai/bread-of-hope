import { FileWarning } from "lucide-react";
import { notFound } from "next/navigation";
import { Container } from "@/components/layout/container";
import { PageHero } from "@/components/layout/page-hero";
import { PageTransition } from "@/components/motion/page-transition";
import { RichText } from "@/components/ui/rich-text";
import { getLegalPage } from "@/lib/content/site";
import { formatDate } from "@/lib/utils";

/** Shared template for /privacy, /terms and /donation-policy. */
export async function LegalDocument({ slug }: { slug: string }) {
  const page = await getLegalPage(slug);
  if (!page) notFound();

  return (
    <PageTransition>
      <main>
        <PageHero
          eyebrow="Legal"
          title={page.title}
          intro={<p>Last updated {formatDate(page.lastUpdated)}</p>}
          breadcrumb={[{ label: "Home", href: "/" }, { label: page.title }]}
        />
        <Container width="prose" className="py-14 md:py-20">
          {page.draft && (
            <div
              role="note"
              className="mb-10 flex gap-4 rounded-2xl border-2 border-amber bg-amber-soft p-5 text-ink"
            >
              <FileWarning
                aria-hidden="true"
                className="mt-0.5 size-5 shrink-0 text-red-strong"
              />
              <p>
                <strong>Draft, not for launch.</strong> This is placeholder
                text. Final wording will be supplied by Bread of Hope or its
                legal counsel before the site goes live.
              </p>
            </div>
          )}
          <RichText value={page.body} />
        </Container>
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
    robots: page?.draft ? { index: false, follow: true } : undefined,
  };
}
