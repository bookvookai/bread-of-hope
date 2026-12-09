import type { Metadata } from "next";
import { PageHero } from "@/components/layout/page-hero";
import { Section } from "@/components/layout/section";
import { PageTransition } from "@/components/motion/page-transition";
import { CtaBand } from "@/components/sections/cta-band";
import { GalleryGrid } from "@/components/sections/gallery-grid";
import { mediaSources } from "@/content/media-sources";
import { getGalleryAlbums } from "@/lib/content/misc";
import { getPage } from "@/lib/content/site";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("gallery");
  return {
    title: page.seo.title,
    description: page.seo.description,
    alternates: { canonical: "/gallery" },
  };
}

export default async function GalleryPage() {
  const [page, albums] = await Promise.all([
    getPage("gallery"),
    getGalleryAlbums(),
  ]);
  // Only pass the files this grid needs to the client component.
  const sources = Object.fromEntries(
    albums.flatMap((a) =>
      mediaSources[a.coverImage.slot]
        ? [[a.coverImage.slot, mediaSources[a.coverImage.slot]!]]
        : [],
    ),
  );

  return (
    <PageTransition>
      <main>
        <PageHero
          eyebrow={page.hero.eyebrow}
          title={page.hero.title}
          intro={page.hero.intro}
          image={page.hero.image}
          breadcrumb={[{ label: "Home", href: "/" }, { label: "Gallery" }]}
        />
        <Section space="lg" aria-labelledby="gallery-title">
          {/* The original grid has no heading; keep one for screen readers. */}
          <h2 id="gallery-title" className="sr-only">
            {page.intro.heading}
          </h2>
          <GalleryGrid albums={albums} sources={sources} />
        </Section>
        <CtaBand cta={page.cta} tone="violet" />
      </main>
    </PageTransition>
  );
}
