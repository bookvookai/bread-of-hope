import type { z } from "zod";
import type { pages as pagesSchema } from "../schema";
import { cardImg, heroImg } from "./_media";

/**
 * Page-level copy for the Phase 2 pages (headings, intros, CTAs), taken from
 * the live site (docs/audit/pages/*.json) and lightly edited for clarity.
 * Collections (people, testimonials, jobs, albums, stats) live in their own files.
 */
export const pages: z.input<typeof pagesSchema> = {
  contact: {
    seo: {
      title: "Contact us",
      description:
        "Get in touch with Bread of Hope about our programs, donations, partnerships, volunteering or joining a Hope Tour. We'd love to hear from you.",
    },
    hero: {
      title: "Contact us",
      intro: "We would love to hear from you.",
      image: heroImg(
        "page.contact.hero",
        "Bread of Hope volunteers smiling with children at an outreach event",
      ),
    },
    intro: {
      eyebrow: "Get in touch",
      heading: "How to reach us",
      body: "Write, call or visit. Our team in Ohio and our coordinators in Nigeria answer every message.",
    },
    form: {
      eyebrow: "Send a message",
      heading: "Love to hear from you",
      body: "Ask us about our programs, donations, how to partner, volunteer, or go on a Hope Tour.",
    },
    map: {
      heading: "Find us in Beavercreek, Ohio",
      consentNote:
        "The map is provided by Google. Loading it shares your IP address with Google.",
    },
    todos: [
      {
        field: "form",
        note: "Contact form arrives in Phase 5; until then the section offers email.",
      },
    ],
  },

  gallery: {
    seo: {
      title: "Gallery",
      description:
        "Photos from Bread of Hope's Hope Tours, medical missions, TechXcite workshops and Children of the Slum outings in Nigeria, Kenya, Gambia and Benin.",
    },
    hero: {
      title: "Gallery",
      intro: "Some of our activities.",
      image: heroImg(
        "page.gallery.hero",
        "Children gathered around Bread of Hope volunteers during a Hope Tour",
      ),
    },
    intro: {
      eyebrow: "In pictures",
      heading: "Where hope has travelled",
      body: "Each album is a community we have served. Select a photo to view it full screen.",
    },
    cta: {
      heading: "Let’s make a difference in the lives of others",
      body: "Every gift helps us reach another community with food, education and care.",
      primary: { label: "Start donating", href: "/donate" },
      secondary: {
        label: "Volunteer with us",
        href: "/get-involved/volunteer",
      },
    },
    todos: [],
  },

  careers: {
    seo: {
      title: "Careers",
      description:
        "Work with Bread of Hope. See open roles and internships, from programme management in Dayton to international missions and media.",
    },
    hero: {
      title: "Careers",
      intro: "We are a volunteer-run organization.",
      image: heroImg(
        "page.careers.hero",
        "Bread of Hope team members planning a programme together",
      ),
    },
    intro: {
      eyebrow: "Ready to make a difference?",
      heading: "Our Careers",
      body: "Paid roles and internships that support our programmes in Ohio and across Africa.",
    },
    noOpenings:
      "There are no open roles right now. You can still volunteer with us, or send your CV to hello@breadhopelife.org for future opportunities.",
    testimonials: {
      eyebrow: "Our feedback",
      heading: "What they’re saying about us",
      body: "We love hearing from our volunteers, the community, and the children we serve.",
    },
    cta: {
      eyebrow: "Not looking for a job?",
      heading: "Volunteer as a Hope Dealer",
      body: "Most of our work is done by volunteers. Give your time and skills to serve children in your community.",
      primary: { label: "Volunteer with us", href: "/get-involved/volunteer" },
      secondary: { label: "Contact us", href: "/contact" },
    },
    todos: [
      {
        field: "roles",
        note: "Confirm which of the 4 roles are still open and how applicants should apply.",
      },
    ],
  },

  impact: {
    seo: {
      title: "Our impact",
      description:
        "See Bread of Hope's impact: children served, meals provided and children back in school across 12 countries, with stories from the field.",
    },
    hero: {
      title: "Impact",
      intro:
        "With every programme and every meal we serve, we're not just feeding bodies, we're fueling dreams.",
      image: heroImg(
        "page.impact.hero",
        "Pupils in a classroom supported by Bread of Hope's back-to-school programme",
      ),
    },
    intro: {
      eyebrow: "We are Hope Dealers",
      heading: "Fighting hopelessness in underserved communities",
      body: "In every corner of the globe, Bread of Hope is rising to the challenge of fighting hopelessness in underserved communities. With every program, each meal we serve, we're not just feeding bodies, we're fueling dreams.",
    },
    stats: {
      eyebrow: "By the numbers",
      heading: "Hope, counted",
      body: "Figures are updated as programmes report back.",
    },
    actions: {
      heading: "Four ways to bring hope",
      tiles: [
        {
          title: "Support",
          subtitle: "They need support",
          href: "/give",
          icon: "hand-heart",
        },
        {
          title: "Prayers",
          subtitle: "Donate or pray",
          href: "/contact",
          icon: "sun",
        },
        {
          title: "Volunteer",
          subtitle: "Join our team",
          href: "/get-involved/volunteer",
          icon: "users",
        },
        {
          title: "Donation",
          subtitle: "Start donating now",
          href: "/donate",
          icon: "heart",
        },
      ],
    },
    report: {
      heading: "Our impact report",
      body: "We are proud to share Bread of Hope's latest Impact Report with you: where your gifts went, who they reached and what comes next.",
      year: 2023,
      cover: cardImg(
        "page.impact.report-cover",
        "Cover of the Bread of Hope impact report",
        undefined,
        "4/3",
      ),
    },
    stories: {
      eyebrow: "Stories",
      heading: "In their own words",
      body: "Children, families and volunteers on what hope looks like.",
    },
    leadership: {
      eyebrow: "Leadership",
      heading: "Why we serve",
    },
    cta: {
      eyebrow: "Join us",
      heading: "Help us write the next chapter",
      body: "When we serve a child, we don't just satisfy their hunger. We give them hope.",
      primary: { label: "Donate", href: "/donate" },
      secondary: { label: "See our programs", href: "/programs" },
    },
    todos: [
      {
        field: "report.file",
        note: "The 2023 Impact Report PDF is missing on the live site (empty /impact page). Supply the PDF (and later years) to enable the download.",
      },
    ],
  },

  about: {
    seo: {
      title: "About us",
      description:
        "Bread of Hope empowers underserved children with food, education, healthcare and shelter. Learn our story, mission, vision, values and team.",
    },
    hero: {
      title: "About us",
      intro: "Feeding the Body, Soul, and Spirit.",
      image: heroImg(
        "page.about.hero",
        "Bread of Hope founder with children during a community visit",
      ),
    },
    intro: {
      eyebrow: "More about Bread of Hope",
      heading: "Only one mission: Bring Hope to Children Across the Globe.",
      highlights: [
        { label: "Donate to Children", href: "/donate" },
        { label: "Give Hope", href: "/get-involved/volunteer" },
      ],
    },
    collageImage: cardImg(
      "page.about.collage",
      "Children in Bread of Hope T-shirts at a community outreach",
      "Close, joyful portrait-format photo of children the programmes serve (the live site used a theme stock photo here).",
      "4/5",
    ),
    mission:
      "Our mission is to empower underserved children and youth with vital resources and support, restoring dignity, and fostering hope.",
    vision:
      "We envision a world where all children, irrespective of their starting point, are equipped with the tools, support, and love they need to lead fulfilling, independent lives.",
    story:
      "At Bread of Hope, we are dedicated to uplifting the homeless, street children, at-risk, orphaned, and those from low-income backgrounds in underserved communities. Through strategic programs and initiatives, we ensure their return to education and cater to their holistic well-being, encompassing nourishment, shelter, healthcare, and emotional and spiritual growth. Our goal is to pave the path to self-sufficiency, allowing every child the opportunity to achieve their full potential. We believe in the boundless potential of every child and aim to be the catalyst that propels them towards their brightest futures.",
    storyImage: cardImg(
      "page.about.story",
      "Children in school uniform smiling outside their classroom",
      "Warm, hopeful group photo of children the programmes serve.",
      "4/3",
    ),
    video: {
      youtubeId: "sPGCIZIfapA",
      title: "Bread of Hope: our story",
      poster: heroImg(
        "page.about.video-poster",
        "Still from the Bread of Hope story video",
      ),
    },
    partnersLabel: "Our partners",
    values: {
      eyebrow: "What guides us",
      heading: "Our core values",
      items: [
        { title: "Youth development", icon: "sprout" },
        { title: "Spirituality", icon: "sun" },
        { title: "Hope", icon: "heart" },
        { title: "Education", icon: "graduation-cap" },
        { title: "Sustainability", icon: "leaf" },
        { title: "Wellbeing", icon: "heart-pulse" },
        { title: "Nurturing the next generation", icon: "hand-heart" },
        { title: "Partnership", icon: "handshake" },
        { title: "Youth power", icon: "zap" },
        { title: "Happiness", icon: "smile" },
        { title: "Children-centric", icon: "users" },
        { title: "Respect", icon: "hand-helping" },
      ],
    },
    team: {
      eyebrow: "Hope Dealers",
      heading: "The people behind Bread of Hope",
      body: "Leadership, board members and the coordinators who serve children on the ground.",
    },
    testimonials: {
      eyebrow: "Our feedback",
      heading: "What they are saying about us",
      body: "Over the past years, we have met many children and visited many communities. Here is what volunteers say.",
    },
    cta: {
      eyebrow: "We’re here to bring Hope",
      heading:
        "Join us as we create a better future for children who need it the most.",
      primary: { label: "Donate", href: "/donate" },
      secondary: {
        label: "Volunteer with us",
        href: "/get-involved/volunteer",
      },
    },
    todos: [
      {
        field: "testimonials.body",
        note: 'Live copy says "over the past 2 years"; the organisation is older now. Confirm the years-serving figure (see impactStats.yearsServing).',
      },
    ],
  },

  volunteer: {
    seo: {
      title: "Volunteer",
      description:
        "Become a Hope Dealer. Join over 100 Bread of Hope volunteers and coordinators serving children in underserved communities worldwide.",
    },
    hero: {
      title: "Volunteers",
      intro: "Our mission is to serve children in underserved communities.",
      image: heroImg(
        "page.volunteer.hero",
        "Volunteers in Bread of Hope T-shirts serving meals to children",
      ),
    },
    intro: {
      eyebrow: "We serve the underserved",
      heading: "Volunteers are the heart of Bread of Hope",
      body: "From Hope Tours across West Africa to breakfast clubs in Ohio, our Hope Dealers give their time, skills and love to children who need it most.",
    },
    team: {
      eyebrow: "We serve the underserved",
      heading: "Our Hope Dealers",
    },
    video: {
      youtubeId: "5z853rsmRa0",
      title: "Bread of Hope volunteers in action",
      poster: heroImg(
        "page.volunteer.video-poster",
        "Still from a video of Bread of Hope volunteers in action",
      ),
    },
    join: {
      eyebrow: "Join us",
      heading: "We believe that we can save more lives",
      body: "We are a volunteer-run organization with over 100 volunteers, country coordinators, and state coordinators in different regions across the globe. We also collaborate with other nonprofits to expand our reach. Join us today to serve children living in underserved communities worldwide.",
      points: [
        "Serve children in your own community",
        "Join a Hope Tour to communities across Africa",
        "Share your skills: teaching, health, media, tech or events",
        "Be part of a global network of coordinators",
      ],
      image: cardImg(
        "page.volunteer.join",
        "A volunteer reading with a child",
        undefined,
        "4/3",
      ),
    },
    testimonials: {
      eyebrow: "Our feedback",
      heading: "What are they saying about us?",
      body: "Hope Dealers are a huge part of the success of our organization. Here is some of their feedback.",
    },
    form: {
      eyebrow: "Join our team of change-makers",
      heading: "Become a Hope Dealer and give back",
      body: "Serve children in your community and be part of a great organization. Tell us a little about yourself and we will be in touch.",
    },
    todos: [
      {
        field: "video",
        note: "Two YouTube videos are linked on the live Volunteers page (5z853rsmRa0, xiiMcPt-WmQ). Confirm which one to feature.",
      },
      {
        field: "form",
        note: "Volunteer application form arrives in Phase 5; until then the section offers email to volunteer@.",
      },
    ],
  },

  partner: {
    seo: {
      title: "Partner with us",
      description:
        "Partner with Bread of Hope as a school, church, company or community group, or donate products and point-of-sale round-ups to help children.",
    },
    hero: {
      title: "Partner with us",
      intro:
        "We love to collaborate with other change agents and nonprofit organizations.",
      image: heroImg(
        "page.partner.hero",
        "Partner organisation volunteers packing school supplies with the Bread of Hope team",
      ),
    },
    intro: {
      eyebrow: "Ready to join us?",
      heading: "Help children in underserved communities",
      body: "We would love to partner with your organization, including civic organizations, schools, groups, fraternities, sororities, clubs, community groups and associations.",
    },
    partnerTypes: {
      heading: "Ways to partner",
      items: [
        {
          title: "Organizations & nonprofits",
          body: "Collaborate on programmes, outreach and Hope Tours to reach more children together.",
          icon: "handshake",
        },
        {
          title: "Schools & libraries",
          body: "Host reading, feeding or tech programmes like Breakfast and a Book and TechXcite.",
          icon: "school",
        },
        {
          title: "Churches & community groups",
          body: "Mobilise volunteers, prayer and giving for children in underserved communities.",
          icon: "users",
        },
        {
          title: "Companies",
          body: "Make Bread of Hope part of your social responsibility, through giving, products or employee volunteering.",
          icon: "building",
        },
      ],
    },
    products: {
      eyebrow: "Donate products",
      heading: "Make giving part of your business",
      body: "Companies can donate products or items to Bread of Hope and make us a part of their social responsibility initiative.",
      points: [
        "Donate products or items our programmes need",
        "Invite customers to give at the point of sale",
        "Round up bills to the nearest figure",
        "Donate change, or a percentage of total sales",
      ],
      image: cardImg(
        "page.partner.products",
        "Boxes of donated school supplies ready for distribution",
        undefined,
        "4/3",
      ),
    },
    supporters: {
      eyebrow: "Our supporters",
      heading: "Organization and corporate supporters",
    },
    form: {
      eyebrow: "Start a partnership",
      heading: "Let’s work together",
      body: "Tell us about your organization and how you would like to help. A partnership form arrives soon; for now, email us.",
    },
    todos: [
      {
        field: "form",
        note: "Partner / product-donation form arrives in Phase 5; until then the section offers email.",
      },
    ],
  },

  programs: {
    seo: {
      title: "Our programs",
      description:
        "Bread of Hope programs bring food, education, healthcare, skills and missions to children in Nigeria, across Africa and in Dayton, Ohio.",
    },
    hero: {
      title: "Initiatives and Programs",
      intro: "Our programs are designed to serve children holistically.",
      image: heroImg(
        "page.programs.hero",
        "Children taking part in a Bread of Hope programme activity",
      ),
    },
    intro: {
      eyebrow: "Initiatives and Programs",
      heading: "Explore Our Programs",
    },
    mission: {
      eyebrow: "Our mission",
      heading: "Our Mission is to Serve Children in Underserved Communities.",
      primary: { label: "About us", href: "/about" },
      secondary: { label: "Donate", href: "/donate" },
    },
    reach: {
      heading: "We Have Served More Than 18,000 Children Globally.",
    },
    todos: [
      {
        field: "reach.heading",
        note: 'Live page says "18000+" children; Home says 18,356 and About 16,151. Heading will follow the confirmed impactStats.childrenServed figure.',
      },
    ],
  },

  news: {
    seo: {
      title: "News and stories",
      description:
        "News, stories and updates from Bread of Hope's programmes: back-to-school, Breakfast and a Book, school meals, TechXcite and Hope Tours.",
    },
    hero: {
      title: "Blog",
      intro:
        "Stories and updates from our programmes, partners and the children and families we serve.",
      image: heroImg(
        "page.news.hero",
        "A Bread of Hope volunteer reading a story to a group of children",
      ),
    },
    intro: {
      eyebrow: "Latest",
      heading: "News and articles",
    },
    empty:
      "No articles in this category yet. Try another category or view all news.",
    cta: {
      heading: "Let’s make a difference in the lives of others",
      body: "Every gift helps write the next story.",
      primary: { label: "Start donating", href: "/donate" },
      secondary: { label: "See our programs", href: "/programs" },
    },
    todos: [],
  },

  events: {
    seo: {
      title: "Events",
      description:
        "Upcoming and past Bread of Hope events: Hope Tours, TechXcite workshops, Breakfast and a Book and InnovateX, in Ohio, Nigeria and beyond.",
    },
    hero: {
      title: "Events",
      intro:
        "We have numerous activities throughout the year. Please refer to our calendar for upcoming event details.",
      image: heroImg(
        "page.events.hero",
        "Students at a TechXcite workshop working together on laptops",
      ),
    },
    upcoming: { eyebrow: "Coming up", heading: "Upcoming Events" },
    past: {
      eyebrow: "2024 Events",
      heading: "Past Events",
      body: "A look back at recent tours, workshops and programmes.",
    },
    empty: {
      heading: "New events are on the way",
      body: "We are planning our next tours and workshops. Sign up to our newsletter below or follow us on social media to hear first.",
    },
    cta: {
      heading: "Let’s make a difference in the lives of children.",
      body: "Host an event with us, sponsor one, or give towards the next.",
      primary: { label: "Donate", href: "/donate" },
      secondary: { label: "Partner with us", href: "/get-involved/partner" },
    },
    todos: [
      {
        field: "upcoming",
        note: "All 5 events are from 2024. Supply upcoming events (dates, venues, registration links).",
      },
    ],
  },

  // The original "Donation" page (/all-donations + /donations-2), built on.
  give: {
    seo: {
      title: "Give",
      description:
        "Give to Bread of Hope: support a campaign, give monthly, give in naira, or give by cheque or bank transfer. Your tax-deductible gift provides hope to children.",
    },
    hero: {
      title: "Donation",
      intro: "Your tax-deductible donation helps to provide hope to children.",
      image: {
        ...heroImg(
          "page.give.hero",
          "Children in Bread of Hope T-shirts smiling together on a bus",
        ),
        focal: "50% 25%",
      },
    },
    ways: {
      eyebrow: "Ready to join us?",
      heading: "Help children in underserved communities",
      collage: {
        slot: "page.give.collage",
        alt: "Children in a classroom in Benin Republic listening during a Bread of Hope visit",
        aspect: "4/5",
        kind: "photo",
        minWidth: 800,
      },
      square: {
        slot: "page.give.square",
        alt: "Pupils holding up their papers in a classroom during a Bread of Hope visit",
        aspect: "1/1",
        kind: "photo",
        minWidth: 800,
      },
      items: [
        {
          title: "Monetary Donation",
          body: "Give and donate on a monthly basis or make a one-time donation.",
          link: { label: "Choose a cause", href: "#causes" },
        },
        {
          title: "Give in naira",
          body: "Supporters in Nigeria can give to any campaign in naira through BridgePay, by bank transfer or USSD.",
          link: { label: "Choose a cause", href: "#causes" },
        },
        {
          title: "Partner with us",
          body: "We love to collaborate with other change agents and nonprofit organizations, including civic organizations, schools, groups, fraternities, sororities, clubs, community groups, associations, etc.",
          link: { label: "Partner with us", href: "/get-involved/partner" },
        },
        {
          title: "Donate Products",
          body: "Companies can donate products or items to Bread of Hope and make us a part of their social responsibility initiative, or invite their customers to round up their bill, donate change, or give a percentage of the total bill at the point of sale.",
          link: { label: "Donate products", href: "/get-involved/partner" },
        },
      ],
    },
    causes: {
      eyebrow: "Start donating today",
      heading: "Donate to our causes",
      body: "Choose a cause close to your heart. 100% of the dollars you donate go to serve the children we serve.",
    },
    ended: {
      heading: "Past campaigns",
      body: "These campaigns have closed. Thank you to everyone who gave.",
    },
    saveLives: {
      eyebrow: "Become a Hope Giver",
      heading: "We can save more lives.",
      body: "Please consider donating to help improve the lives of children in underserved communities worldwide. Your contribution will provide essential resources including education, food, shelter and healthcare. Thank you for your generosity.",
      tiles: [
        {
          title: "Support",
          subtitle: "Partner with us",
          href: "/get-involved/partner",
          icon: "hand-heart",
          tone: "red",
        },
        {
          title: "Pray",
          subtitle: "Prayers needed",
          href: "/contact",
          icon: "sun",
          tone: "amber",
        },
        {
          title: "Volunteer",
          subtitle: "Join our team",
          href: "/get-involved/volunteer",
          icon: "globe",
          tone: "teal",
        },
        {
          title: "Donate",
          subtitle: "Start donating now",
          href: "#causes",
          icon: "heart",
          tone: "violet",
        },
      ],
    },
    offline: {
      eyebrow: "Other ways to give",
      heading: "Give by cheque or bank transfer",
      body: "Prefer not to give online? These gifts count towards our campaigns too. Tell us which cause you'd like to support.",
      items: [
        {
          title: "By cheque",
          icon: "mail",
          lines: [
            "Payable to Bread of Hope Inc.",
            "70 Birch Alley, Suite 240",
            "Beavercreek, OH 45440, USA",
          ],
          note: "Write the campaign name on the memo line.",
        },
        {
          title: "Bank transfer (US)",
          icon: "landmark",
          lines: ["Account details to be supplied by Bread of Hope."],
          note: "Email us after you give so we can send your receipt.",
        },
        {
          title: "In naira",
          icon: "banknote",
          lines: [
            "Use the BridgePay box on any campaign page.",
            "Bank transfer and USSD are accepted.",
          ],
          note: "Add the campaign code to your transfer narration.",
        },
      ],
    },
    faq: {
      eyebrow: "Questions",
      heading: "Frequently asked questions",
      items: [
        {
          question: "Is my donation tax-deductible?",
          answer:
            "Yes, for US taxpayers. Bread of Hope Inc. is a 501(c)(3) not-for-profit organization (EIN 88-0791190), and gifts are tax-deductible to the extent allowed by law. You'll receive a receipt for your records.",
        },
        {
          question: "How much of my gift goes to the children?",
          answer:
            "100% of the dollars you donate go to serve the children we serve, through our feeding, education, healthcare, skills and outreach programs.",
        },
        {
          question: "Can I give every month?",
          answer:
            "Yes. Monthly giving lets us plan meals, school fees and medical care ahead. You can change or cancel a monthly gift at any time.",
        },
        {
          question: "Can I give from Nigeria?",
          answer:
            "Yes. Every active campaign has a “Give in naira” box powered by BridgePay. Pay by bank transfer or USSD, and your gift is counted towards that campaign.",
        },
        {
          question: "Can I choose where my money goes?",
          answer:
            "Yes. Give to a specific campaign below, or choose “Support all our programs” to let us use your gift where it is needed most.",
        },
        {
          question: "Who do I contact about a gift?",
          answer:
            "Email hello@breadhopelife.org or call +1 (937) 999-7439, and we'll be happy to help.",
        },
      ],
    },
    cta: {
      heading: "Let’s make a difference in the lives of children.",
      primary: { label: "Start donating", href: "#causes" },
    },
    todos: [
      {
        field: "offline",
        note: "Supply the US bank transfer / ACH details (or confirm we should only say “email us”), and confirm cheques go to the Beavercreek address.",
      },
      {
        field: "faq",
        note: "Review the FAQ answers, especially monthly giving (depends on Phase 7) and the 100% statement.",
      },
    ],
  },

  home: {
    seo: {
      title: "Bread of Hope | Feeding the body, soul, and spirit",
      description:
        "Bread of Hope is a 501(c)(3) nonprofit feeding, educating and caring for children in underserved communities across Africa and the US. Give hope today.",
    },
    hero: {
      label: "Bread of Hope highlights",
      interval: 7,
      slides: [
        {
          layout: "standard",
          heading: "Feeding the body, soul, and spirit.",
          lead: "We are brightening futures, one child at a time.",
          image: heroImg(
            "home.hero.1",
            "Children smiling together at a Bread of Hope outreach",
            "Slide 1 background (full-width, shown with a teal tint). Wide, joyful scene of children; subject on the right half so the headline on the left stays readable.",
          ),
          cta: { label: "Discover more", href: "/about" },
        },
        {
          layout: "standard",
          heading: "Give them a helping hand",
          lead: "Every child deserves an education, good health, nutritious meals, and safe shelter.",
          image: heroImg(
            "home.hero.2",
            "A child reaching out to hold a volunteer's hand",
            "Slide 2 background (full-width, teal tint). Hands or a child with a volunteer; subject on the right half.",
          ),
          cta: { label: "Discover more", href: "/about" },
          video: {
            youtubeId: "0UU6GR1JHks",
            title: "Bread of Hope: give them a helping hand",
          },
        },
        {
          layout: "spark",
          kicker: ["Every kind act towards", "a child sparks"],
          heading: "Hope",
          image: heroImg(
            "home.hero.3",
            "A child laughing while splashing water",
            "Slide 3 background (full-width, teal tint). The live site uses a child splashing water; centred composition, text sits in the middle.",
          ),
          cta: { label: "Discover more", href: "/about" },
          video: {
            youtubeId: "0UU6GR1JHks",
            title: "Bread of Hope: every kind act sparks hope",
          },
        },
      ],
    },
    stats: {
      eyebrow: "Our impact",
      heading: "Every kind act towards a child sparks hope",
    },
    whatWeDo: {
      eyebrow: "We are Hope Dealers",
      heading: "What we do",
      body: "Bread of Hope empowers children in underserved communities to reach their full potential. We provide access to nutritious food, quality education, and safe shelter while fostering their emotional resilience and spiritual growth.",
    },
    // Copy as on the live site.
    whoWeServe: {
      eyebrow: "Who We Serve",
      heading: "We serve children in underserved communities.",
      body: "Bread of Hope empowers children in underserved communities to reach their full potential. We provide access to nutritious food, quality education, and safe shelter while fostering their emotional resilience and spiritual growth.",
      image: cardImg(
        "home.who-we-serve",
        "Children in school uniform holding up their school letters",
        "Portrait photo for the Who We Serve collage (shown 4:5). The live site uses the theme's demo photo here; ours is a real Bread of Hope photo.",
        "4/5",
      ),
      features: [
        {
          title: "Sponsor a child to go to school",
          themeIcon: "volunteer",
          tone: "teal",
        },
        {
          title: "Donate to help feed a child",
          themeIcon: "solidarity",
          tone: "violet",
        },
      ],
      points: [
        "Your donation of $25 a month will help get a child off the street",
        "Your $10 donation on HopeFull will help feed a child.",
      ],
      // The live button goes to the all-donations list (/give, built in Phase 7).
      cta: { label: "Discover more", href: "/programs" },
    },
    // Copy as on the live site.
    giving: {
      eyebrow: "Make a Donation",
      heading: "Become a Hope Giver",
      imageHeading: "Help us serve more children",
      body: "100% of the dollars you donate go to serve the children we serve.",
      campaign: "support-all-our-programs",
      image: {
        slot: "home.giving",
        alt: "Children sharing a meal at a Bread of Hope programme",
        aspect: "4/5",
        kind: "photo",
        minWidth: 1200,
      },
    },
    urgent: {
      eyebrow: "Start donating today",
      heading: "Find urgent causes",
      body: "Choose a cause close to your heart. Every gift goes straight to the children.",
    },
    supporters: { heading: "Organization and corporate supporters" },
    testimonials: {
      eyebrow: "Our feedback",
      heading: "What are they saying about us?",
      body: "Recipients, community members, and others love how we serve.",
    },
    hopefull: {
      eyebrow: "HopeFull",
      heading: "Help us build the HopeFull app and program in Dayton",
      body: "Be a part of the solution to fight hunger. HopeFull connects children and families in Dayton, Ohio with surplus food and essential resources, and your donation helps bring hope.",
      points: [
        "Rescue surplus food",
        "Feed children in Dayton",
        "Connect families to resources",
      ],
      video: {
        youtubeId: "xiiMcPt-WmQ",
        title: "HopeFull: fighting child hunger in Dayton",
        poster: heroImg(
          "home.hopefull.video-poster",
          "Still from the HopeFull programme video",
        ),
      },
      cta: {
        label: "Support HopeFull",
        href: "/campaigns/help-us-build-the-hopefull-app",
      },
    },
    programmes: {
      eyebrow: "Our programs",
      heading: "Programs that bring hope",
    },
    news: {
      eyebrow: "Read our latest blogs",
      heading: "Latest news & articles",
    },
    todos: [
      {
        field: "whoWeServe.points",
        note: 'Monthly giving ("$25 a month") is promised but not available until Phase 7. Keep, or reword until then?',
      },
    ],
  },
};
