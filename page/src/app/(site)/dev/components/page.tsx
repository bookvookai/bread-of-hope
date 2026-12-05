import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CampaignCard } from "@/components/cards/campaign-card";
import { EventCard } from "@/components/cards/event-card";
import { PersonCard } from "@/components/cards/person-card";
import { PostCard } from "@/components/cards/post-card";
import { ProgrammeCard } from "@/components/cards/programme-card";
import { CheckCircle } from "@/components/icons/check-circle";
import { ThemeIcon, type ThemeIconName } from "@/components/icons/theme-icons";
import { PageHero } from "@/components/layout/page-hero";
import { Section } from "@/components/layout/section";
import { SectionHeading } from "@/components/layout/section-heading";
import { Tagline } from "@/components/layout/tagline";
import { MediaImage } from "@/components/media/media-image";
import { Marquee } from "@/components/motion/marquee";
import { PageTransition } from "@/components/motion/page-transition";
import { Parallax } from "@/components/motion/parallax";
import { Reveal } from "@/components/motion/reveal";
import { Stagger, StaggerItem } from "@/components/motion/stagger";
import { Milestones } from "@/components/sections/milestones";
import { QuickDonate } from "@/components/sections/quick-donate";
import { TestimonialsSection } from "@/components/sections/testimonials-section";
import { Ticker } from "@/components/sections/ticker";
import { Accordion } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Icon } from "@/components/ui/icon";
import { ProgressBar } from "@/components/ui/progress-bar";
import { RichText } from "@/components/ui/rich-text";
import { Stat } from "@/components/ui/stat";
import { VideoButton, VideoModal } from "@/components/ui/video-modal";
import { getCampaigns } from "@/lib/content/campaigns";
import { getEvents } from "@/lib/content/events";
import { getPartners, getPeople } from "@/lib/content/people";
import {
  getCategoryLabels,
  getProgramme,
  getProgrammes,
} from "@/lib/content/programmes";
import { getImpactStats } from "@/lib/content/site";
import {
  getPostCategories,
  getPosts,
  getTestimonials,
} from "@/lib/content/stories";
import { showDevRoutes } from "@/lib/site";
import { formatCurrency } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Component library",
  robots: { index: false, follow: false },
};

/** Illustrative progress values for the demo only (real totals come from the ledger in P7). */
const DEMO_RAISED = [3780, 6200, 11950, 980];

const swatches = [
  ["red", "bg-red", "#E93624", "Decorative / large text"],
  ["red-strong", "bg-red-strong", "#D02B1A", "Buttons, white text 5.2:1"],
  ["teal", "bg-teal", "#138999", "Decorative / large text"],
  ["teal-strong", "bg-teal-strong", "#0E6F7C", "Links & text, 5.9:1"],
  ["pine", "bg-pine", "#144047", "Dark sections, white 11.3:1"],
  ["pine-deep", "bg-pine-deep", "#0C2A2F", "Footer"],
  ["amber", "bg-amber", "#F0AB24", "Accent on dark; ink text"],
  ["sun", "bg-sun", "#F5E822", "Highlight on dark only"],
  ["violet-strong", "bg-violet-strong", "#7A3BD1", "HopeFull, white 6.2:1"],
  ["ink", "bg-ink", "#000A0C", "Headings"],
  ["muted", "bg-muted", "#55656A", "Secondary text, 6.1:1"],
  ["mist", "bg-mist", "#F1F6F7", "Light sections"],
] as const;

/** Campaign card colours (the original's per-campaign "give colour"). */
const accents = [
  ["orange", "#DF5311", "Tag/percent #C2470E (white 5.0:1)"],
  ["green", "#17A714", "Tag/percent #13870F (white 4.7:1)"],
  ["gold", "#F1A91C", "Ink on tag; percent #8A5A00"],
  ["red", "#E93624", "Tag/percent #D02B1A (white 5.2:1)"],
] as const;

/** Line icons lifted from the original theme's icon fonts. */
const themeIcons: ThemeIconName[] = [
  "fruit",
  "mission",
  "crowdfunding",
  "thumbsUp",
  "volunteer",
  "solidarity",
  "quotes",
];

/** Matches the home stats row order. */
const statOrder = ["campaigns", "fundsRaised", "childrenServed", "volunteers"];

export default async function ComponentsPage() {
  if (!showDevRoutes) notFound();

  const [
    programmes,
    campaigns,
    posts,
    postCategories,
    events,
    people,
    testimonials,
    partners,
    stats,
    hopeTour,
  ] = await Promise.all([
    getProgrammes(),
    getCampaigns(),
    getPosts({ limit: 3 }),
    getPostCategories(),
    getEvents(),
    getPeople(),
    getTestimonials(),
    getPartners(),
    getImpactStats("home"),
    getProgramme("hope-tour"),
  ]);

  const programmeLabels = await Promise.all(
    programmes.slice(0, 4).map((p) => getCategoryLabels(p.categories)),
  );
  const firstPost = posts[0];
  // One campaign per card colour, plus an ended one, to show every state.
  const accentCampaigns = [
    ...(["orange", "green", "gold"] as const).flatMap((a) => {
      const c = campaigns.find((x) => x.accent === a && x.status === "active");
      return c ? [c] : [];
    }),
    ...campaigns.filter((c) => c.status !== "active").slice(0, 1),
  ];
  const giving = campaigns.find((c) => c.featured) ?? campaigns[0];
  const bandStats = stats
    .filter((s) => statOrder.includes(s.key))
    .sort((a, b) => statOrder.indexOf(a.key) - statOrder.indexOf(b.key));

  return (
    <PageTransition>
      <main className="flex-1">
        <PageHero
          eyebrow="Phase 0 · Design system"
          title="Component library"
          intro="Every building block of the new Bread of Hope site, rendered with real (seeded) content and placeholder imagery. Internal page: not indexed, hidden in production."
          breadcrumb={[
            { label: "Home", href: "/" },
            { label: "Dev" },
            { label: "Components" },
          ]}
          image={hopeTour?.heroImage}
          actions={
            <>
              <Button variant="donate" href="#buttons">
                Donate
              </Button>
              <Button variant="outline-light" href="#cards" arrow>
                Jump to cards
              </Button>
            </>
          }
        />

        {/* Colours */}
        <Section id="colours">
          <SectionHeading
            eyebrow="Tokens"
            title="Colour"
            intro="Brand palette with accessible “strong” variants. The default Tailwind palette is disabled."
          />
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {swatches.map(([name, cls, hex, note]) => (
              <div
                key={name}
                className="overflow-hidden rounded-2xl border border-line"
              >
                <div className={`h-20 ${cls}`} />
                <div className="p-3 text-sm">
                  <p className="font-display font-bold text-ink">{name}</p>
                  <p className="font-mono text-xs text-muted">{hex}</p>
                  <p className="mt-1 text-xs text-muted">{note}</p>
                </div>
              </div>
            ))}
          </div>
          <h3 className="mt-12 mb-4 font-display text-lg font-bold text-pine">
            Campaign colours
          </h3>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {accents.map(([name, hex, note]) => (
              <div key={name} className="border border-line">
                <div className="h-12" style={{ background: hex }} />
                <div className="p-3 text-sm">
                  <p className="font-display font-bold text-ink">{name}</p>
                  <p className="font-mono text-xs text-muted">{hex}</p>
                  <p className="mt-1 text-xs text-muted">{note}</p>
                </div>
              </div>
            ))}
          </div>
        </Section>

        {/* Type */}
        <Section id="type" tone="mist">
          <SectionHeading
            eyebrow="Tokens"
            title="Typography"
            intro="Manrope for display, Inter for text. Fluid sizes from 360px to 1440px."
          />
          <div className="mb-12 border-b border-line pb-12">
            <Tagline>Home-style section heading</Tagline>
            <p className="mt-3 text-section font-extrabold tracking-tight text-pine">
              Find urgent causes
            </p>
            <p className="mt-3 max-w-2xl text-sm text-muted">
              <code>Tagline</code> (plain text + short red rule, amber on dark)
              over a <code>text-section</code> title in pine. Used by every
              rebuilt home section, the newsletter band and the footer columns.
            </p>
          </div>
          <div className="flex flex-col gap-6">
            <p className="font-display text-display font-extrabold text-ink">
              Feeding the body, soul, and spirit.
            </p>
            <p className="font-display text-h1 font-extrabold text-ink">
              We are Hope Dealers
            </p>
            <p className="font-display text-h2 font-extrabold text-ink">
              Find urgent causes
            </p>
            <p className="font-display text-h3 font-extrabold text-ink">
              Off the Street, Back to School
            </p>
            <p className="max-w-2xl text-lead text-muted">
              Lead paragraph. We are brightening futures, one child at a time,
              through food, education, healthcare and mission across 12
              countries.
            </p>
            <p className="max-w-2xl">
              Body text in Inter. 100% of the dollars you give go directly to
              programmes that feed, teach and care for children.{" "}
              <a
                href="#type"
                className="font-semibold text-teal-strong underline underline-offset-4"
              >
                Inline link
              </a>
              .
            </p>
          </div>
        </Section>

        {/* Buttons */}
        <Section id="buttons">
          <SectionHeading eyebrow="Components" title="Buttons & badges" />
          <div className="flex flex-col gap-8">
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="donate">Donate now</Button>
              <Button variant="primary" arrow>
                Primary
              </Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="dark">Dark</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="link" arrow>
                Text link
              </Button>
              <Button variant="primary" disabled>
                Disabled
              </Button>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button size="sm">Small</Button>
              <Button size="md">Medium</Button>
              <Button size="lg">Large</Button>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="teal">Education</Badge>
              <Badge tone="red">Urgent</Badge>
              <Badge tone="amber">Feeding Program</Badge>
              <Badge tone="violet">HopeFull</Badge>
              <Badge tone="neutral">Past event</Badge>
              <Badge tone="solid">Ended</Badge>
              <Badge tone="teal" size="md">
                <Icon name="globe" className="size-3.5" /> Global
              </Badge>
            </div>
          </div>
        </Section>

        <Section tone="pine" space="sm">
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="donate">Donate now</Button>
            <Button variant="light" arrow>
              Light
            </Button>
            <Button variant="outline-light">Outline light</Button>
            <Badge tone="glass">Glass badge</Badge>
            <VideoButton
              youtubeId="0UU6GR1JHks"
              title="Bread of Hope highlights"
              label="Watch Video"
            />
          </div>
        </Section>

        {/* Brand marks */}
        <Section id="marks">
          <SectionHeading
            eyebrow="Brand marks"
            title="Theme icons & ticks"
            intro="Line icons lifted from the original Paroti icon fonts as inline SVG (licence: confirm with the client), and the gold check used in lists."
          />
          <div className="flex flex-wrap gap-6">
            {themeIcons.map((name) => (
              <figure
                key={name}
                className="flex w-28 flex-col items-center gap-3 border border-line p-4"
              >
                <ThemeIcon name={name} className="size-12 text-teal" />
                <figcaption className="font-mono text-xs text-muted">
                  {name}
                </figcaption>
              </figure>
            ))}
          </div>
          <ul className="mt-10 flex flex-col gap-3">
            <li className="flex gap-3 font-medium">
              <CheckCircle />
              Gold check on light (Who We Serve)
            </li>
            <li className="flex w-fit gap-3 bg-violet-strong px-4 py-2 font-semibold text-white">
              <CheckCircle tick="#7a3bd1" />
              Gold check on violet (HopeFull)
            </li>
          </ul>
        </Section>

        {/* Stats */}
        <Milestones stats={bandStats} label="Milestones (home stats row)" />

        <Section id="stats" tone="pine">
          <SectionHeading
            invert
            eyebrow="Impact"
            title="Counters (from impactStats)"
            intro="Count up once when visible; final value is server-rendered and announced to screen readers. “?” marks figures awaiting the client (dev only)."
          />
          <div className="grid grid-cols-2 gap-10 lg:grid-cols-4">
            {stats.map((s) => (
              <Stat
                key={s.key}
                tone="dark"
                value={s.value}
                prefix={s.prefix}
                suffix={s.suffix}
                label={s.label}
                unconfirmed={s.unconfirmed}
                icon={
                  s.icon ? <Icon name={s.icon} className="size-6" /> : undefined
                }
              />
            ))}
          </div>
        </Section>

        {/* Media */}
        <Section id="media">
          <SectionHeading
            eyebrow="Media"
            title="Placeholders"
            intro="Every image is a slot. Missing files render a same-size branded placeholder (slot id shown in dev). Run bun run assets:list for the full request list."
          />
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <MediaImage
              media={{ slot: "demo.photo", alt: "Demo photo", aspect: "4/3" }}
              className="rounded-2xl"
            />
            <MediaImage
              media={{
                slot: "demo.portrait",
                alt: "Demo portrait",
                aspect: "4/5",
                kind: "person",
              }}
              placeholderLabel="VE"
              className="rounded-2xl"
            />
            <MediaImage
              media={{
                slot: "demo.logo",
                alt: "Demo logo",
                aspect: "3/2",
                kind: "logo",
              }}
              placeholderLabel="Step In Doctors"
              className="rounded-2xl"
            />
            <MediaImage
              media={{
                slot: "demo.video",
                alt: "Demo video poster",
                aspect: "16/9",
                kind: "video-poster",
              }}
              className="rounded-2xl"
            />
          </div>
        </Section>

        {/* Cards */}
        <Section id="cards" tone="mist">
          <SectionHeading
            eyebrow="Cards"
            title="Programmes"
            action={
              <Button variant="outline" size="sm" arrow href="#cards">
                View all
              </Button>
            }
          />
          <Stagger className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {programmes.slice(0, 4).map((p, i) => (
              <StaggerItem key={p.slug}>
                <ProgrammeCard
                  programme={p}
                  categoryLabels={programmeLabels[i] ?? []}
                />
              </StaggerItem>
            ))}
          </Stagger>
        </Section>

        <Section>
          <SectionHeading
            eyebrow="Cards"
            title="Campaigns"
            intro={`One card per campaign colour, plus an ended campaign. Progress values are demo numbers (${DEMO_RAISED.map((n) => formatCurrency(n)).join(", ")}); real totals come from the donations ledger.`}
          />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {accentCampaigns.map((c, i) => (
              <CampaignCard
                key={c.slug}
                campaign={c}
                raised={DEMO_RAISED[i] ?? 0}
                donors={[42, 18, 97, 12][i]}
              />
            ))}
          </div>
          <div className="mt-10 max-w-md">
            <ProgressBar
              value={3780}
              max={15000}
              label="Demo progress"
              valueText="$3,780 of $15,000"
              tone="teal"
            />
          </div>
        </Section>

        {giving && (
          <Section tone="pine" id="quick-donate">
            <SectionHeading
              invert
              eyebrow="Giving"
              title="Quick donate"
              intro="The original GiveWP form, rebuilt: $ amount box and level buttons stay in sync, optional monthly, and the button says what will happen. Used in the home “Become a Hope Giver” block."
            />
            <QuickDonate
              className="max-w-xl"
              campaignSlug={giving.slug}
              campaignTitle={giving.title}
              amounts={giving.suggestedAmounts}
              minAmount={giving.minAmount}
              allowRecurring={giving.allowRecurring}
              defaultAmount={100}
            />
          </Section>
        )}

        <Section tone="mist">
          <SectionHeading eyebrow="Cards" title="News" />
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((p) => (
              <PostCard
                key={p.slug}
                post={p}
                categoryLabel={
                  postCategories.find((c) => c.slug === p.categories[0])?.title
                }
              />
            ))}
          </div>
          <p className="mt-6 text-sm text-muted">
            Red date block and “Read more” kept from the original blog card.
          </p>
        </Section>

        <Section>
          <SectionHeading eyebrow="Cards" title="Events" />
          <div className="grid gap-4 lg:grid-cols-2">
            {events.slice(0, 4).map((e) => (
              <EventCard key={e.slug} event={e} past />
            ))}
          </div>
        </Section>

        <Section tone="mist">
          <SectionHeading eyebrow="Cards" title="People" />
          <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
            {people.slice(0, 4).map((p) => (
              <PersonCard key={p.slug} person={p} />
            ))}
          </div>
        </Section>

        {/* Testimonials */}
        <TestimonialsSection
          id="carousel"
          testimonials={testimonials.slice(0, 4)}
          eyebrow="Our feedback"
          heading="What are they saying about us?"
          body="One quote at a time; auto-advances, pauses on hover or focus, never moves for reduced motion."
          cta={{ label: "View all feedbacks", href: "/impact" }}
        />

        {/* Ticker + marquee */}
        {hopeTour && (
          <Ticker label="Hope Tour at a glance" items={hopeTour.tickerItems} />
        )}
        <Section space="sm">
          <p className="mb-6 text-center font-display text-eyebrow font-bold text-muted uppercase">
            Organization and corporate supporters
          </p>
          <Marquee label="Our supporters" duration={30} gap="1.5rem">
            {partners.map((p) => (
              <div
                key={p.slug}
                className="w-44 overflow-hidden rounded-2xl border border-line"
              >
                <MediaImage
                  media={p.logo}
                  placeholderLabel={p.name}
                  sizes="176px"
                />
              </div>
            ))}
          </Marquee>
        </Section>

        {/* Overlays */}
        <Section tone="mist" id="overlays">
          <SectionHeading
            eyebrow="Overlays"
            title="Dialog, video & accordion"
            intro="The video poster uses the hero’s white “Watch Video” button; nothing loads from YouTube until it is clicked."
          />
          <div className="grid items-start gap-10 lg:grid-cols-2">
            <div className="flex flex-col gap-6">
              <VideoModal
                youtubeId="sPGCIZIfapA"
                title="Bread of Hope: our story"
                label="Watch our story"
                poster={{
                  slot: "about.video-poster",
                  alt: "Children at a Bread of Hope outreach",
                  aspect: "16/9",
                }}
              />
              <Dialog
                title="Scan to give"
                description="Each campaign gets its own payment link and QR code (Phase 7)."
                trigger={<Button variant="secondary">Open a dialog</Button>}
                size="sm"
              >
                <div className="grid aspect-square place-items-center rounded-2xl bg-mist text-muted">
                  QR code
                </div>
              </Dialog>
            </div>
            <Accordion
              items={[
                {
                  id: "tax",
                  title: "Is my donation tax-deductible?",
                  content:
                    "Bread of Hope (BOH-USA) is a recognized 501(c)(3) not-for-profit organisation, EIN 88-0791190. Demo copy.",
                },
                {
                  id: "monthly",
                  title: "Can I give monthly?",
                  content:
                    "Monthly giving arrives with the new donation system in Phase 7. Demo copy.",
                },
                {
                  id: "cheque",
                  title: "Can I give by cheque or bank transfer?",
                  content:
                    "Yes. Offline giving instructions will live on the Give page. Demo copy.",
                },
              ]}
            />
          </div>
        </Section>

        {/* Motion */}
        <Section id="motion">
          <SectionHeading
            eyebrow="Motion"
            title="Reveal, stagger & parallax"
            intro="Runs once on scroll, transform/opacity only, respects reduced motion, visible without JavaScript."
          />
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div className="flex flex-col gap-4">
              {(["up", "left", "right"] as const).map((d, i) => (
                <Reveal
                  key={d}
                  direction={d}
                  delay={i * 0.1}
                  className="rounded-2xl bg-mist p-6 font-display font-bold text-ink"
                >
                  Reveal {d}
                </Reveal>
              ))}
            </div>
            <Parallax className="aspect-4/3 rounded-card" distance={30}>
              <MediaImage
                media={{
                  slot: "demo.parallax",
                  alt: "Parallax demo",
                  aspect: "4/3",
                }}
                className="scale-110"
              />
            </Parallax>
          </div>
        </Section>

        {/* Rich text */}
        {firstPost && (
          <Section tone="mist" id="rich-text">
            <SectionHeading
              eyebrow="Rich text"
              title={firstPost.title}
              intro="Portable Text–compatible content rendered by <RichText>."
            />
            <RichText
              value={firstPost.body.slice(0, 8)}
              className="max-w-prose"
            />
          </Section>
        )}
      </main>
    </PageTransition>
  );
}
