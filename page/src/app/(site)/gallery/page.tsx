import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHero } from "@/components/layout/page-hero";
import { Section } from "@/components/layout/section";
import { PageTransition } from "@/components/motion/page-transition";
import { CtaBand } from "@/components/sections/cta-band";
import {
  GalleryGrid,
  type GalleryPhoto,
} from "@/components/sections/gallery-grid";
import { Pagination } from "@/components/ui/pagination";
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

/** Photos per page: a full 3-column grid (4 rows) on desktop. */
const PER_PAGE = 12;

/** Every album's photos in display order, cover first. */
async function getGalleryPhotos(): Promise<GalleryPhoto[]> {
  const albums = await getGalleryAlbums();
  return albums.flatMap((a) =>
    [a.coverImage, ...a.images].map((media, i) => ({
      key: `${a.slug}-${i}`,
      media,
      title: a.title,
      location: a.location,
      date: a.date,
    })),
  );
}

function SkeletonGrid() {
  return (
    <ul aria-hidden="true" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }, (_, i) => (
        <li key={i} className="aspect-square animate-pulse bg-mist" />
      ))}
    </ul>
  );
}

/** The current page of photos (`?page=2`), with the page links under it. */
async function PhotoPage({
  searchParams,
}: {
  searchParams: PageProps<"/gallery">["searchParams"];
}) {
  const [photos, { page: raw }] = await Promise.all([
    getGalleryPhotos(),
    searchParams,
  ]);
  const pageCount = Math.max(1, Math.ceil(photos.length / PER_PAGE));
  const asked = Number(Array.isArray(raw) ? raw[0] : raw);
  // Out-of-range or junk page numbers show the nearest real page.
  const page = Number.isInteger(asked)
    ? Math.min(Math.max(asked, 1), pageCount)
    : 1;
  const shown = photos.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  return (
    <>
      {pageCount > 1 && (
        <p className="mb-6 text-center text-sm text-muted">
          Page {page} of {pageCount}
        </p>
      )}
      <GalleryGrid key={page} photos={shown} />
      <Pagination
        page={page}
        pageCount={pageCount}
        href={(n) =>
          n === 1 ? "/gallery#photos" : `/gallery?page=${n}#photos`
        }
        label="Gallery pages"
        className="mt-12"
      />
    </>
  );
}

export default async function GalleryPage(props: PageProps<"/gallery">) {
  const page = await getPage("gallery");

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
        <Section
          id="photos"
          space="lg"
          aria-labelledby="gallery-title"
          className="scroll-mt-24"
        >
          {/* The original grid has no heading; keep one for screen readers. */}
          <h2 id="gallery-title" className="sr-only">
            {page.intro.heading}
          </h2>
          <Suspense fallback={<SkeletonGrid />}>
            <PhotoPage searchParams={props.searchParams} />
          </Suspense>
        </Section>
        <CtaBand cta={page.cta} tone="violet" />
      </main>
    </PageTransition>
  );
}
