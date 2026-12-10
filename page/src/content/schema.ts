/**
 * Content schema: the single source of truth for content shapes.
 *
 * The site's content model. Everything is edited in Sanity (../studio) and
 * checked against these schemas when loaded (src/sanity/data). Rules:
 * - Every routable document has `slug` and optional `seo`.
 * - Images are `MediaRef`s (alt + aspect, and the Sanity photo in `image`).
 *   Without a photo they render a branded placeholder of the same size.
 * - Rich text is Portable Text (`RichText`).
 */
import { z } from "zod";

/* ------------------------------------------------------------------ */
/* Primitives                                                          */
/* ------------------------------------------------------------------ */

export const slug = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "slug must be kebab-case");

export const isoDate = z.iso.date(); // YYYY-MM-DD
export const isoDateTime = z.iso.datetime({ offset: true });

export const aspect = z.enum([
  "21/9",
  "16/9",
  "3/2",
  "4/3",
  "1/1",
  "4/5",
  "3/4",
]);
export type Aspect = z.infer<typeof aspect>;

/** A reference to an image slot. Alt text lives with the content (as in Sanity). */
export const mediaRef = z.object({
  /** Stable id, dot-separated, e.g. `programme.hopetour.hero`. */
  slot: z.string().regex(/^[a-z0-9-]+(\.[a-z0-9-]+)*$/),
  /** Required. Describe the image; use "" only for purely decorative images. */
  alt: z.string(),
  aspect: aspect.default("3/2"),
  /** What the placeholder should look like until the asset arrives. */
  kind: z.enum(["photo", "person", "logo", "video-poster"]).default("photo"),
  /** Focal point as CSS object-position, e.g. "50% 30%". */
  focal: z.string().optional(),
  /** Minimum source width we need from the client (px). */
  minWidth: z.number().int().positive().default(1600),
  /** Free-text brief for the client/photographer. */
  brief: z.string().optional(),
  /**
   * The photo itself, from Sanity. Without it the site looks the slot up in
   * media-sources.ts (the logo), else shows a placeholder.
   */
  image: z
    .object({
      src: z.url(),
      width: z.number().int().positive(),
      height: z.number().int().positive(),
      lqip: z.string().optional(),
    })
    .optional(),
});
export type MediaRef = z.input<typeof mediaRef>;
export type MediaRefResolved = z.output<typeof mediaRef>;

export const seo = z.object({
  title: z.string().max(70).optional(),
  description: z.string().max(170).optional(),
  ogImage: mediaRef.optional(),
  noIndex: z.boolean().optional(),
});

export const link = z.object({
  label: z.string(),
  href: z.string(),
  external: z.boolean().optional(),
});
export type LinkItem = z.infer<typeof link>;

export const youtubeId = z.string().regex(/^[A-Za-z0-9_-]{11}$/);

/** A value or note awaiting client confirmation. */
export const clientTodo = z.object({
  field: z.string(),
  note: z.string(),
});

/* ------------------------------------------------------------------ */
/* Rich text (Portable Text–compatible)                                */
/* ------------------------------------------------------------------ */

export const span = z.object({
  _type: z.literal("span"),
  _key: z.string(),
  text: z.string(),
  marks: z.array(z.string()).default([]),
});

export const markDef = z.object({
  _type: z.literal("link"),
  _key: z.string(),
  href: z.string(),
});

export const block = z.object({
  _type: z.literal("block"),
  _key: z.string(),
  style: z.enum(["normal", "h2", "h3", "h4", "blockquote"]).default("normal"),
  listItem: z.enum(["bullet", "number"]).optional(),
  level: z.number().int().optional(),
  children: z.array(span),
  markDefs: z.array(markDef).default([]),
});

export const richText = z.array(block);
export type RichText = z.input<typeof richText>;
export type Block = z.input<typeof block>;

/* ------------------------------------------------------------------ */
/* Singletons                                                          */
/* ------------------------------------------------------------------ */

export const navItem: z.ZodType<NavItem> = z.lazy(() =>
  z.object({
    label: z.string(),
    href: z.string(),
    description: z.string().optional(),
    children: z.array(navItem).optional(),
  }),
);
export type NavItem = {
  label: string;
  href: string;
  description?: string;
  children?: NavItem[];
};

export const siteSettings = z.object({
  orgName: z.string(),
  shortName: z.string(),
  tagline: z.string(),
  description: z.string(),
  mainNav: z.array(navItem),
  primaryCta: link,
  footerColumns: z.array(z.object({ title: z.string(), links: z.array(link) })),
  footerBlurb: z.string(),
  contact: z.object({
    emails: z.array(z.object({ label: z.string(), address: z.email() })),
    phones: z.array(
      z.object({ label: z.string(), number: z.string(), country: z.string() }),
    ),
    address: z.object({
      lines: z.array(z.string()),
      city: z.string(),
      region: z.string(),
      postalCode: z.string(),
      country: z.string(),
    }),
    mapQuery: z.string(),
  }),
  socials: z.array(
    z.object({
      platform: z.enum(["facebook", "instagram", "x", "youtube", "linkedin"]),
      handle: z.string(),
      url: z.url(),
    }),
  ),
  legal: z.object({
    statement: z.string(),
    ein: z.string(),
    foreignRegistration: z.string(),
  }),
  newsletter: z.object({
    /** Off until sign-ups go to a real mailing list. */
    show: z.boolean().default(false),
    heading: z.string().default(""),
    body: z.string().default(""),
  }),
  todos: z.array(clientTodo).default([]),
});
export type SiteSettings = z.infer<typeof siteSettings>;

export const statKey = z.enum([
  "childrenServed",
  "childrenBackToSchool",
  "mealsServed",
  "hopeTourChildren",
  "volunteers",
  "countries",
  "fundsRaised",
  "yearsServing",
  "campaigns",
  "medicalMission",
]);
export type StatKey = z.infer<typeof statKey>;

export const impactStat = z.object({
  key: statKey,
  label: z.string(),
  value: z.number(),
  prefix: z.string().optional(),
  suffix: z.string().optional(),
  icon: z.string().optional(), // lucide icon name
  asOfDate: isoDate.optional(),
  sourceNote: z.string(),
  showOn: z.array(z.enum(["home", "about", "impact", "programs", "volunteer"])),
  /** True until the client confirms the canonical value (§5.1). */
  unconfirmed: z.boolean().default(true),
});
export const impactStats = z.object({ stats: z.array(impactStat) });
export type ImpactStat = z.infer<typeof impactStat>;

/* ------------------------------------------------------------------ */
/* Documents                                                           */
/* ------------------------------------------------------------------ */

export const programmeCategory = z.object({ slug, title: z.string() });
export type ProgrammeCategory = z.infer<typeof programmeCategory>;

export const focusArea = z.object({
  slug,
  title: z.string(),
  blurb: z.string(),
  icon: z.string(),
  image: mediaRef,
  href: z.string().optional(),
  order: z.number(),
});
export type FocusArea = z.infer<typeof focusArea>;

export const person = z.object({
  slug,
  name: z.string(),
  photo: mediaRef,
  roles: z.array(
    z.object({
      title: z.string(),
      unit: z.string().optional(),
      current: z.boolean().default(true),
    }),
  ),
  groups: z.array(
    z.enum(["leadership", "board", "staff", "coordinator", "volunteer"]),
  ),
  bio: z.string().optional(),
  country: z.string().optional(),
  showOnTeamPage: z.boolean().default(true),
  order: z.number().default(100),
  todos: z.array(clientTodo).default([]),
});
export type Person = z.infer<typeof person>;

export const testimonial = z.object({
  id: z.string(),
  quote: z.string(),
  /** Either a person slug... */
  person: slug.optional(),
  /** ...or a free-form attribution. */
  name: z.string().optional(),
  descriptor: z.string().optional(),
  photo: mediaRef.optional(),
  context: z.enum([
    "volunteer",
    "beneficiary",
    "partner",
    "leadership",
    "donor",
  ]),
  approved: z.boolean().default(false),
  featuredOn: z
    .array(z.enum(["home", "about", "impact", "volunteer", "careers", "give"]))
    .default([]),
  todos: z.array(clientTodo).default([]),
});
export type Testimonial = z.infer<typeof testimonial>;

export const partner = z.object({
  slug,
  name: z.string(),
  logo: mediaRef,
  url: z.url().optional(),
  description: z.string().optional(),
  tier: z.enum(["organization", "corporate"]),
  order: z.number().default(100),
  todos: z.array(clientTodo).default([]),
});
export type Partner = z.infer<typeof partner>;

export const programme = z.object({
  slug,
  title: z.string(),
  categories: z.array(slug),
  status: z.enum(["active", "paused", "past"]),
  summary: z.string(),
  heroImage: mediaRef,
  tickerItems: z
    .array(z.object({ word: z.string(), subtitle: z.string() }))
    .max(4),
  gallery: z.array(mediaRef),
  impactLine: z.string(),
  region: z.string(),
  problem: richText,
  solution: richText,
  ctaHeadline: z.string(),
  mission: z.string(),
  impactStory: z.string(),
  donateBlurb: z.string(),
  /** Title of the third ticked point (the original varies it per programme). */
  donateTitle: z.string().default("Donate or join us"),
  video: youtubeId.optional(),
  /** Shown until the video plays; else one of the programme's photos. */
  videoPoster: mediaRef.optional(),
  externalSite: z.url().optional(),
  relatedCampaigns: z.array(slug).default([]),
  order: z.number(),
  /** Hidden from the grid on the current site; kept so the client can decide. */
  listed: z.boolean().default(true),
  seo: seo.optional(),
  todos: z.array(clientTodo).default([]),
});
export type Programme = z.infer<typeof programme>;

export const campaign = z
  .object({
    slug,
    title: z.string(),
    status: z.enum(["draft", "active", "closed", "archived"]),
    programme: slug.optional(),
    categories: z.array(z.string()).default([]),
    /** Card colour (the original's per-campaign "give colour"): tag, image rule and progress. */
    accent: z.enum(["red", "orange", "green", "gold"]).default("orange"),
    summary: z.string(),
    body: richText,
    heroImage: mediaRef,
    gallery: z.array(mediaRef).default([]),
    goalAmount: z.number().positive(),
    currency: z.literal("USD").default("USD"),
    startDate: isoDate.optional(),
    endDate: isoDate.optional(),
    suggestedAmounts: z
      .array(z.number().positive())
      .default([10, 25, 50, 100, 250]),
    minAmount: z.number().positive().default(5),
    /** Largest single gift. Stripe donation links cap "donor chooses" amounts at $10,000. */
    maxAmount: z.number().positive().max(10_000).default(10_000),
    presetAmount: z.number().positive().optional(),
    allowRecurring: z.boolean().default(true),
    /** Cheques/cash recorded manually (and, if agreed, the GiveWP opening balance). */
    offlineRaisedAdjustment: z.number().min(0).default(0),
    showProgress: z.boolean().default(true),
    /** Recent donors list. Off until Bread of Hope decides on names / amounts (§10). */
    showDonorWall: z.boolean().default(false),
    /**
     * Naira giving: the embed code staff copy from the BridgePay Business app
     * ("Website embed" ➜ Copy embed code). A plain pay link or embed URL also
     * works. Never rendered as HTML; see src/lib/bridgepay.ts.
     */
    bridgepayEmbed: z.string().optional(),
    /** "Match widget with Bread of Hope style" (Phase 8 checkbox in Studio). */
    bridgepayMatchStyle: z.boolean().default(true),
    featured: z.boolean().default(false),
    seo: seo.optional(),
    todos: z.array(clientTodo).default([]),
  })
  .refine((c) => !c.startDate || !c.endDate || c.endDate >= c.startDate, {
    message: "endDate must be on or after startDate",
    path: ["endDate"],
  });
export type Campaign = z.infer<typeof campaign>;

export const postCategory = z.object({ slug, title: z.string() });
export type PostCategory = z.infer<typeof postCategory>;

export const post = z.object({
  slug,
  legacyPath: z.string().optional(),
  title: z.string(),
  publishedAt: isoDate,
  author: slug.optional(),
  categories: z.array(slug),
  excerpt: z.string().min(40),
  mainImage: mediaRef,
  body: richText,
  relatedProgrammes: z.array(slug).default([]),
  seo: seo.optional(),
  todos: z.array(clientTodo).default([]),
});
export type Post = z.infer<typeof post>;

export const event = z
  .object({
    slug,
    legacySlug: z.string().optional(),
    title: z.string(),
    /** Local wall-clock times in `timezone`. */
    start: z.string().regex(/^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2})?$/),
    end: z.string().regex(/^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2})?$/),
    allDay: z.boolean().default(false),
    timezone: z.string(),
    venue: z.object({
      name: z.string().optional(),
      address: z.string().optional(),
      city: z.string(),
      region: z.string().optional(),
      country: z.string(),
    }),
    organizer: z.string().default("Bread of Hope"),
    category: z.string(),
    summary: z.string(),
    body: richText,
    image: mediaRef,
    registrationUrl: z.url().optional(),
    externalUrl: z.url().optional(),
    relatedProgramme: slug.optional(),
    seo: seo.optional(),
    todos: z.array(clientTodo).default([]),
  })
  .refine((e) => e.end >= e.start, {
    message: "end must be on or after start",
    path: ["end"],
  });
export type Event = z.infer<typeof event>;

export const galleryAlbum = z.object({
  slug,
  title: z.string(),
  location: z.string().default(""),
  date: z.string().optional(), // year or ISO date
  programme: slug.optional(),
  coverImage: mediaRef,
  images: z.array(mediaRef).default([]),
  youtubeVideos: z.array(youtubeId).default([]),
  order: z.number(),
  todos: z.array(clientTodo).default([]),
});
export type GalleryAlbum = z.infer<typeof galleryAlbum>;

export const job = z.object({
  slug,
  title: z.string(),
  employmentType: z.enum([
    "full-time",
    "part-time",
    "remote",
    "flexible",
    "internship",
  ]),
  location: z.string(),
  summary: z.string(),
  body: richText,
  postedAt: isoDate.optional(),
  closesAt: isoDate.optional(),
  status: z.enum(["open", "closed"]),
  applyMethod: z.enum(["form", "email", "external"]).default("email"),
  applyTarget: z.string().optional(),
  todos: z.array(clientTodo).default([]),
});
export type Job = z.infer<typeof job>;

export const redirect = z.object({
  from: z.string().startsWith("/"),
  to: z.string(),
  permanent: z.boolean().default(true),
  /** 410 Gone instead of a redirect. `to` is ignored. */
  gone: z.boolean().default(false),
});
export type Redirect = z.infer<typeof redirect>;

export const legalPage = z.object({
  slug,
  title: z.string(),
  body: richText,
  lastUpdated: isoDate,
  /** Placeholder copy until the client/lawyer supplies the real text. */
  draft: z.boolean().default(true),
});
export type LegalPage = z.infer<typeof legalPage>;

/* ------------------------------------------------------------------ */
/* Page singletons (copy editors can change without code; §7)          */
/* ------------------------------------------------------------------ */

export const pageHero = z.object({
  eyebrow: z.string().optional(),
  title: z.string(),
  intro: z.string().optional(),
  image: mediaRef.optional(),
});

export const sectionCopy = z.object({
  eyebrow: z.string().optional(),
  heading: z.string(),
  body: z.string().optional(),
});

export const ctaBlock = z.object({
  eyebrow: z.string().optional(),
  heading: z.string(),
  body: z.string().optional(),
  primary: link,
  secondary: link.optional(),
});

const pageBase = {
  seo: z.object({
    title: z.string().max(70),
    description: z.string().min(50).max(170),
  }),
  hero: pageHero,
  todos: z.array(clientTodo).default([]),
};

export const contactPage = z.object({
  ...pageBase,
  intro: sectionCopy,
  form: sectionCopy,
  map: z.object({ heading: z.string() }),
});

export const galleryPage = z.object({
  ...pageBase,
  intro: sectionCopy,
  cta: ctaBlock,
});

export const careersPage = z.object({
  ...pageBase,
  intro: sectionCopy,
  noOpenings: z.string(),
  testimonials: sectionCopy,
  cta: ctaBlock,
});

export const impactPage = z.object({
  ...pageBase,
  intro: sectionCopy,
  stats: sectionCopy,
  actions: z.object({
    heading: z.string(),
    tiles: z.array(
      z.object({
        title: z.string(),
        subtitle: z.string(),
        href: z.string(),
        icon: z.string(),
      }),
    ),
  }),
  report: z.object({
    heading: z.string(),
    body: z.string(),
    year: z.number().int().optional(),
    /** Path/URL of the PDF. The download is hidden until this is set. */
    file: z.string().optional(),
    cover: mediaRef,
  }),
  stories: sectionCopy,
  leadership: sectionCopy,
  cta: ctaBlock,
});

export const aboutPage = z.object({
  ...pageBase,
  intro: sectionCopy.extend({
    /** The two tick "chips" under the heading (original: Donate to Children, Give Hope). */
    highlights: z.array(link).max(2).default([]),
  }),
  mission: z.string(),
  vision: z.string(),
  story: z.string(),
  /** Collage: tall photo (left) and the overlapping square one (right). */
  collageImage: mediaRef,
  storyImage: mediaRef,
  video: z.object({ youtubeId, title: z.string(), poster: mediaRef }),
  /** Partner logo strip heading (screen readers; the original has none visible). */
  partnersLabel: z.string(),
  values: z.object({
    eyebrow: z.string().optional(),
    heading: z.string(),
    items: z.array(z.object({ title: z.string(), icon: z.string() })),
  }),
  team: sectionCopy,
  testimonials: sectionCopy,
  cta: ctaBlock,
});

export const volunteerPage = z.object({
  ...pageBase,
  intro: sectionCopy,
  team: sectionCopy,
  video: z
    .object({ youtubeId, title: z.string(), poster: mediaRef })
    .optional(),
  join: z.object({
    eyebrow: z.string().optional(),
    heading: z.string(),
    body: z.string(),
    points: z.array(z.string()),
    image: mediaRef,
  }),
  testimonials: sectionCopy,
  form: sectionCopy,
});

export const partnerPage = z.object({
  ...pageBase,
  intro: sectionCopy,
  partnerTypes: z.object({
    heading: z.string(),
    items: z.array(
      z.object({ title: z.string(), body: z.string(), icon: z.string() }),
    ),
  }),
  products: z.object({
    eyebrow: z.string().optional(),
    heading: z.string(),
    body: z.string(),
    points: z.array(z.string()),
    image: mediaRef,
  }),
  supporters: sectionCopy,
  form: sectionCopy,
});

export const programsPage = z.object({
  ...pageBase,
  intro: sectionCopy,
  /** Light band after the grid (the original's mission statement + About us). */
  mission: ctaBlock,
  /** Red band with the partner logos ("We have served more than…"). */
  reach: sectionCopy,
});

export const newsPage = z.object({
  ...pageBase,
  intro: sectionCopy,
  empty: z.string(),
  cta: ctaBlock,
});

export const eventsPage = z.object({
  ...pageBase,
  upcoming: sectionCopy,
  past: sectionCopy,
  /** Shown when there are no upcoming events. */
  empty: z.object({ heading: z.string(), body: z.string() }),
  cta: ctaBlock,
});

/** /give: the original "Donation" page (all-donations + donations-2), built on. */
export const givePage = z.object({
  ...pageBase,
  /** Collage + ticked "ways to give" (original: Monetary / Partner / Products). */
  ways: sectionCopy.extend({
    collage: mediaRef,
    square: mediaRef,
    items: z.array(
      z.object({
        title: z.string(),
        body: z.string(),
        link: link.optional(),
      }),
    ),
  }),
  /** Active campaign grid. */
  causes: sectionCopy,
  /** Closed campaigns, shown smaller. */
  ended: sectionCopy,
  /** "We can save more lives" + founder quote + four colour tiles. */
  saveLives: sectionCopy.extend({
    tiles: z
      .array(
        z.object({
          title: z.string(),
          subtitle: z.string(),
          href: z.string(),
          icon: z.string(),
          tone: z.enum(["red", "amber", "teal", "violet"]),
        }),
      )
      .length(4),
  }),
  /** Cheque, bank transfer and other offline ways. */
  offline: sectionCopy.extend({
    items: z.array(
      z.object({
        title: z.string(),
        icon: z.string(),
        lines: z.array(z.string()),
        note: z.string().optional(),
      }),
    ),
  }),
  faq: sectionCopy.extend({
    items: z.array(z.object({ question: z.string(), answer: z.string() })),
  }),
  cta: ctaBlock,
});

export const homePage = z.object({
  ...pageBase,
  /** The rotating hero (mirrors the original Slider Revolution slides). */
  hero: z.object({
    /** Accessible name for the carousel. */
    label: z.string(),
    /** Seconds each slide shows before advancing. */
    interval: z.number().min(4).max(15).default(7),
    slides: z
      .array(
        z.object({
          /** "standard": big left-aligned headline. "spark": centred kicker lines + one giant word. */
          layout: z.enum(["standard", "spark"]),
          heading: z.string(),
          lead: z.string().optional(),
          /** Small uppercase lines above the giant word ("spark" layout). */
          kicker: z.array(z.string()).optional(),
          image: mediaRef,
          cta: link,
          video: z.object({ youtubeId, title: z.string() }).optional(),
        }),
      )
      .min(1)
      .max(5),
  }),
  stats: sectionCopy,
  whatWeDo: sectionCopy,
  /** The original "Who We Serve" block: photo collage, two icon features, a checklist. */
  whoWeServe: z.object({
    eyebrow: z.string(),
    heading: z.string(),
    body: z.string(),
    image: mediaRef,
    features: z
      .array(
        z.object({
          title: z.string(),
          /** Original theme line icon (see components/icons/theme-icons). */
          themeIcon: z.enum([
            "volunteer",
            "solidarity",
            "fruit",
            "mission",
            "crowdfunding",
            "thumbsUp",
          ]),
          tone: z.enum(["teal", "violet"]),
        }),
      )
      .max(2),
    points: z.array(z.string()).max(4),
    cta: link,
  }),
  /** The original "Become a Hope Giver" block: form on the left, photo + progress on the right. */
  giving: z.object({
    eyebrow: z.string(),
    heading: z.string(),
    /** Heading over the photo ("Help us serve more children"). */
    imageHeading: z.string(),
    body: z.string(),
    /** Campaign the quick-donate block gives to. */
    campaign: slug,
    image: mediaRef,
  }),
  urgent: sectionCopy,
  supporters: sectionCopy,
  testimonials: sectionCopy,
  hopefull: z.object({
    eyebrow: z.string(),
    heading: z.string(),
    body: z.string(),
    points: z.array(z.string()),
    video: z.object({ youtubeId, title: z.string(), poster: mediaRef }),
    cta: link,
  }),
  programmes: sectionCopy,
  news: sectionCopy,
});

export const pages = z.object({
  contact: contactPage,
  gallery: galleryPage,
  careers: careersPage,
  impact: impactPage,
  about: aboutPage,
  volunteer: volunteerPage,
  partner: partnerPage,
  programs: programsPage,
  news: newsPage,
  events: eventsPage,
  give: givePage,
  home: homePage,
});
export type Pages = z.infer<typeof pages>;

/** Words on /donate, the Stripe return pages and /donor (Studio: Donation pages). */
export const donationPages = z.object({
  donate: z.object({
    intro: z.string(),
    formHeading: z.string(),
    reasons: z
      .array(z.object({ title: z.string(), text: z.string() }))
      .min(1)
      .max(3),
  }),
  thankYou: z.object({
    intro: z.string(),
    message: z.string(),
    bankPending: z.string(),
    shareHeading: z.string(),
  }),
  cancelled: z.object({ heading: z.string(), body: z.string() }),
  donor: z.object({
    intro: z.string(),
    heading: z.string(),
    body: z.string(),
    canDo: z.array(z.string()).min(1).max(3),
    offlineNote: z.string(),
  }),
});
export type DonationPages = z.infer<typeof donationPages>;
