import { ArrowRight, ArrowUpRight, Check } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";
import { CampaignCard } from "@/components/cards/campaign-card";
import { Container } from "@/components/layout/container";
import { PageHero } from "@/components/layout/page-hero";
import { Section } from "@/components/layout/section";
import { Tagline } from "@/components/layout/tagline";
import { MediaImage } from "@/components/media/media-image";
import { PageTransition } from "@/components/motion/page-transition";
import { Reveal } from "@/components/motion/reveal";
import { Stagger, StaggerItem } from "@/components/motion/stagger";
import { Button } from "@/components/ui/button";
import { RichText } from "@/components/ui/rich-text";
import { VideoModal } from "@/components/ui/video-modal";
import { getCampaign, getCampaignStats } from "@/lib/content/campaigns";
import { mediaSources } from "@/content/media-sources";
import { getProgramme, getProgrammes } from "@/lib/content/programmes";
import { cn } from "@/lib/utils";

export async function generateStaticParams() {
  const programmes = await getProgrammes({ includeUnlisted: true });
  return programmes.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/programs/[slug]">): Promise<Metadata> {
  const programme = await getProgramme((await params).slug);
  if (!programme) return {};
  return {
    title: programme.seo?.title ?? programme.title,
    description: programme.seo?.description ?? programme.summary.slice(0, 160),
    alternates: { canonical: `/programs/${programme.slug}` },
  };
}

/**
 * Programme page, after the original "case" template: banner, a wide strip of
 * three photos with the Program / Impact / Region card over its foot, the
 * problem, "How We Solve This Problem", the framed video beside the call to
 * join or donate with its three ticked points, then "Learn more about our
 * Events and Programs" with photo tiles and the closing donate line.
 *
 * Built on: a Donate button wherever the page asks for support, live
 * campaigns for the programme (only open ones), programme names on the tiles,
 * and hover motion throughout.
 */
export default async function ProgrammePage({
  params,
}: PageProps<"/programs/[slug]">) {
  const programme = await getProgramme((await params).slug);
  if (!programme) notFound();

  const [all, campaigns] = await Promise.all([
    getProgrammes(),
    Promise.all(programme.relatedCampaigns.map((slug) => getCampaign(slug))),
  ]);
  const open = campaigns.filter((c) => c !== null && c.status === "active");
  const stats = await Promise.all(open.map((c) => getCampaignStats(c!.slug)));
  const donateHref = open[0] ? `/campaigns/${open[0].slug}` : "/donate";

  // The next three programmes in display order, wrapping round.
  const at = all.findIndex((p) => p.slug === programme.slug);
  const others = [1, 2, 3]
    .map((n) => all[(Math.max(at, 0) + n) % all.length])
    .filter((p) => p && p.slug !== programme.slug);

  const strip = programme.gallery.length
    ? programme.gallery.slice(0, 3)
    : [programme.heroImage];

  // Video still: its own poster when we have one, else a programme photo.
  const posterSlot = `programme.${programme.slug}.video-poster`;
  const poster = mediaSources[posterSlot]
    ? {
        slot: posterSlot,
        alt: `Still from a ${programme.title} video`,
        aspect: "4/3" as const,
      }
    : {
        ...(programme.gallery[2] ?? programme.heroImage),
        aspect: "4/3" as const,
      };

  const facts = [
    { label: "Program", value: programme.title },
    { label: "Impact", value: programme.impactLine },
    { label: "Region", value: programme.region },
  ].filter((f) => f.value);

  const points = [
    { title: "Our mission", text: programme.mission },
    { title: "Impact stories", text: programme.impactStory },
    { title: programme.donateTitle, text: programme.donateBlurb },
  ].filter((p) => p.text);

  return (
    <PageTransition>
      <main>
        <PageHero
          title={programme.title}
          image={programme.heroImage}
          breadcrumb={[
            { label: "Home", href: "/" },
            { label: "Programs", href: "/programs" },
            { label: programme.title },
          ]}
        />

        {/* Photo strip + info card */}
        <div className="relative pt-12 md:pt-16">
          <div className="mx-auto max-w-[94rem] px-4 sm:px-6">
            <Stagger
              as="ul"
              className={cn(
                "grid gap-4 md:gap-5",
                strip.length > 1 && "sm:grid-cols-3",
              )}
            >
              {strip.map((img, i) => (
                <StaggerItem
                  as="li"
                  key={img.slot}
                  className="group/photo overflow-hidden"
                >
                  {i === 0 ? (
                    // The programme card's photo morphs into this one.
                    <ViewTransition
                      name={`programme-${programme.slug}`}
                      share="morph"
                      default="none"
                    >
                      <MediaImage
                        media={{
                          ...img,
                          aspect: strip.length > 1 ? "4/3" : "21/9",
                        }}
                        preload
                        sizes="(min-width: 640px) 33vw, 100vw"
                        imgClassName="transition-transform duration-1000 ease-out-expo group-hover/photo:scale-105"
                      />
                    </ViewTransition>
                  ) : (
                    <MediaImage
                      media={{ ...img, aspect: "4/3" }}
                      sizes="(min-width: 640px) 33vw, 100vw"
                      imgClassName="transition-transform duration-1000 ease-out-expo group-hover/photo:scale-105"
                    />
                  )}
                </StaggerItem>
              ))}
            </Stagger>
          </div>

          <Container className="relative z-10 -mt-10 md:-mt-16">
            <Reveal className="flex flex-col gap-6 bg-white p-6 shadow-lift md:flex-row md:items-center md:justify-between md:px-10 md:py-8">
              <dl className="grid flex-1 gap-5 sm:grid-cols-3 md:gap-8">
                {facts.map(({ label, value }) => (
                  <div key={label} className="flex flex-col gap-1">
                    <dt className="flex items-center gap-2 text-sm text-muted">
                      {label}
                      <span aria-hidden="true" className="h-0.5 w-5 bg-amber" />
                    </dt>
                    <dd className="font-display text-lg leading-snug font-bold text-pine">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
              <div className="flex flex-wrap gap-3">
                <Button href={donateHref} variant="donate">
                  Donate
                </Button>
                {programme.externalSite && (
                  <Button
                    href={programme.externalSite}
                    variant="outline"
                    className="gap-2"
                  >
                    Visit the website
                    <ArrowUpRight aria-hidden="true" className="size-4" />
                    <span className="sr-only">(opens in a new tab)</span>
                  </Button>
                )}
              </div>
            </Reveal>
          </Container>
        </div>

        {/* Problem + how we solve it */}
        {(programme.problem.length > 0 || programme.solution.length > 0) && (
          <Section space="md">
            {programme.problem.length > 0 && (
              <Reveal className="max-w-4xl">
                <RichText
                  value={programme.problem}
                  className="text-[clamp(1.125rem,1rem+0.4vw,1.375rem)] leading-relaxed text-body"
                />
              </Reveal>
            )}
            {programme.solution.length > 0 && (
              <div
                className={cn(
                  "grid gap-6 lg:grid-cols-[1fr_2fr] lg:gap-16",
                  programme.problem.length > 0 &&
                    "mt-14 border-t border-line pt-12 md:mt-16",
                )}
              >
                <Reveal>
                  <Tagline>The solution</Tagline>
                  <h2 className="mt-3 text-[clamp(1.75rem,1.4rem+1.4vw,2.5rem)] leading-tight font-extrabold text-pine">
                    How We Solve This Problem
                  </h2>
                </Reveal>
                <Reveal delay={0.1}>
                  <RichText value={programme.solution} className="text-muted" />
                </Reveal>
              </div>
            )}
          </Section>
        )}

        {/* Video + join or donate */}
        <Section space="md" className="pt-0 md:pt-0">
          <div className="grid gap-14 lg:grid-cols-2 lg:items-center lg:gap-16">
            <Reveal className="relative mr-6 mb-6 ml-6 lg:ml-0">
              {/* The original's red block and gold frame around the video */}
              <span
                aria-hidden="true"
                className="absolute -bottom-6 -left-6 h-3/4 w-2/3 bg-red"
              />
              <span
                aria-hidden="true"
                className="absolute -right-6 -bottom-6 size-28 border-2 border-amber md:size-36"
              />
              <div className="relative">
                {programme.video ? (
                  <VideoModal
                    youtubeId={programme.video}
                    title={`${programme.title}: video`}
                    label="Watch the story"
                    className="rounded-none"
                    poster={poster}
                  />
                ) : (
                  <MediaImage
                    media={{ ...programme.heroImage, aspect: "4/3" }}
                  />
                )}
              </div>
            </Reveal>

            <Reveal delay={0.1} className="flex flex-col gap-8">
              <h2 className="text-[clamp(1.5rem,1.25rem+1vw,2.125rem)] leading-tight font-extrabold text-red-strong">
                {programme.ctaHeadline || `Support ${programme.title}`}
              </h2>
              {points.length > 0 && (
                <ul className="flex flex-col gap-6">
                  {points.map(({ title, text }) => (
                    <li key={title} className="group/point flex gap-5">
                      <span
                        aria-hidden="true"
                        className="grid size-12 shrink-0 place-items-center bg-mist text-teal-strong transition-colors duration-300 group-hover/point:bg-teal-strong group-hover/point:text-white"
                      >
                        <span className="grid size-6 place-items-center rounded-full border-2 border-current">
                          <Check className="size-3.5" strokeWidth={3} />
                        </span>
                      </span>
                      <div>
                        <h3 className="font-display text-lg font-bold text-pine">
                          {title}
                        </h3>
                        <p className="mt-1 text-muted">{text}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
              <div>
                <Button href={donateHref} variant="donate" size="lg">
                  Donate to {programme.title}
                </Button>
              </div>
            </Reveal>
          </div>
        </Section>

        {/* Open campaigns for this programme */}
        {open.length > 0 && (
          <Section space="md" className="pt-0 md:pt-0">
            <Reveal className="mb-8">
              <Tagline>Give</Tagline>
              <h2 className="mt-3 text-[clamp(1.75rem,1.4rem+1.4vw,2.5rem)] leading-tight font-extrabold text-pine">
                Support {programme.title}
              </h2>
            </Reveal>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {open.map((c, i) => (
                <CampaignCard
                  key={c!.slug}
                  campaign={c!}
                  raised={stats[i]?.raised ?? 0}
                />
              ))}
            </div>
          </Section>
        )}

        {/* Learn more */}
        {others.length > 0 && (
          <Section tone="mist" aria-labelledby="learn-more-title">
            <Reveal className="mb-10 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <div>
                <Tagline>Find out about Bread of Hope</Tagline>
                <h2
                  id="learn-more-title"
                  className="mt-3 max-w-2xl text-[clamp(1.75rem,1.3rem+1.8vw,2.75rem)] leading-tight font-extrabold text-pine"
                >
                  Learn more about our Events and Programs
                </h2>
              </div>
              <Button href="/programs" arrow>
                All programs
              </Button>
            </Reveal>
            <Stagger as="ul" className="grid gap-5 sm:grid-cols-3">
              {others.map((p) => (
                <StaggerItem as="li" key={p.slug}>
                  <Link
                    href={`/programs/${p.slug}`}
                    className="group/tile relative block overflow-hidden focus-visible:outline-offset-4"
                  >
                    <MediaImage
                      media={{ ...p.heroImage, aspect: "4/5" }}
                      sizes="(min-width: 640px) 33vw, 100vw"
                      imgClassName="transition-transform duration-700 ease-out-expo group-hover/tile:scale-105"
                    />
                    <span className="absolute inset-0 bg-linear-to-t from-pine/90 via-pine/10 to-transparent" />
                    <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-6 text-white">
                      <span className="font-display text-xl font-extrabold">
                        {p.title}
                      </span>
                      <span
                        aria-hidden="true"
                        className="grid size-11 shrink-0 place-items-center rounded-full bg-white/15 backdrop-blur-sm transition-colors duration-300 group-hover/tile:bg-red-strong"
                      >
                        <ArrowRight className="size-5 transition-transform duration-300 group-hover/tile:translate-x-0.5" />
                      </span>
                    </span>
                  </Link>
                </StaggerItem>
              ))}
            </Stagger>
            <Reveal className="mt-14 flex flex-col items-center gap-5 text-center">
              <p className="font-display text-lg font-bold text-pine md:text-xl">
                Bread of Hope – Feeding the body, soul, and spirit.
              </p>
              <Button href="/donate" variant="donate">
                Donate now
              </Button>
            </Reveal>
          </Section>
        )}
      </main>
    </PageTransition>
  );
}
