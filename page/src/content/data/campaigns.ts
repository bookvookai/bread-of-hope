import type { z } from "zod";
import type { campaign } from "../schema";
import { rich, p } from "../rich";
import { cardImg, heroImg } from "./_media";

const confirmStatus = (status: string) => ({
  field: "status",
  note: `Set to "${status}" from the content audit (today is 2026-12-03). Please confirm.`,
});

const openingBalance = {
  field: "offlineRaisedAdjustment",
  note: "Set to 0. Decide whether to carry over the GiveWP raised total as an opening balance, and record any cheque/cash gifts here.",
};

/** The 7 GiveWP campaigns (REBUILD-PLAN §5.2), with clean slugs. "Raised" comes from the ledger. */
export const campaigns: z.input<typeof campaign>[] = [
  {
    slug: "support-all-our-programs",
    legacySlug: "support-all-our-programs",
    title: "Support all our programs",
    status: "active",
    categories: [],
    accent: "orange",
    summary:
      "Give where it is needed most across every Bread of Hope programme, from feeding and education to healthcare and missions.",
    body: rich(
      p(
        "Your gift supports all of Bread of Hope’s work with children in underserved communities: nutritious food, quality education, healthcare, skills and short-term missions.",
      ),
      p("100% of the dollars you donate goes to serve the children we serve."),
    ),
    heroImage: heroImg(
      "campaign.support-all-our-programs.hero",
      "Children and Bread of Hope volunteers smiling together at an outreach event",
      "General, upbeat image representing all programmes; works as the default donate image.",
    ),
    goalAmount: 10000,
    featured: true,
    seo: {
      title: "Support all our programs",
      description:
        "Give where it is needed most across every Bread of Hope programme for children in underserved communities.",
    },
    todos: [
      confirmStatus("active"),
      {
        field: "featured",
        note: "Chosen as the featured (default) campaign in place of the stale Summer 2024 campaign. Confirm.",
      },
      {
        field: "body",
        note: 'The live campaign page has no description. Copy here is assembled from the site\'s own statements (home page "100% of the dollars you donate…"). Please review.',
      },
      openingBalance,
    ],
  },
  {
    slug: "feed-a-child",
    legacySlug: "feedachild-2",
    title: "Feed a Child",
    status: "active",
    programme: "hope-meal-initiative",
    categories: ["Education", "Feeding Program"],
    accent: "gold",
    summary:
      "Provide daily breakfasts for children in underserved communities through the Hope Meal Initiative.",
    body: rich(
      p(
        "The “Hope Meal Initiative” is a vital program aligned with the mission of offering education and nutrition to children in underserved communities. This initiative focuses on providing daily breakfasts to children, ensuring they receive the necessary nutrition to start their day right.",
      ),
    ),
    heroImage: heroImg(
      "campaign.feed-a-child.hero",
      "Schoolchildren holding bread and smiling during a Hope Meal breakfast",
      "A child or group of children eating breakfast at school.",
    ),
    gallery: [
      cardImg(
        "campaign.feed-a-child.gallery-1",
        "Volunteers serving breakfast to pupils at an adopted school",
      ),
      cardImg(
        "campaign.feed-a-child.gallery-2",
        "Trays of bread delivered by a local bakery partner",
      ),
    ],
    goalAmount: 6500,
    // TEST widget from another BridgePay organisation, so the layout can be
    // reviewed. Replace with Bread of Hope's own embed code before launch.
    bridgepayEmbed:
      '<iframe src="https://app.bridgepay.com.ng/pay/KQbhGcAG_TDQhs1wT4SfQA/embed" title="Payment progress" width="100%" height="360" style="border:0;max-width:480px" loading="lazy"></iframe>',
    seo: {
      title: "Feed a Child",
      description:
        "Provide daily breakfasts for children in underserved communities through the Hope Meal Initiative.",
    },
    todos: [
      confirmStatus("active"),
      openingBalance,
      {
        field: "bridgepayEmbed",
        note: "TEST embed code from another BridgePay organisation (for layout review only). Replace with this campaign's code from Bread of Hope's BridgePay Business app before launch.",
      },
    ],
  },
  {
    slug: "off-the-street-back-to-school",
    legacySlug: "off-the-streets-back-to-school",
    title: "Off The Street, Back To School",
    status: "active",
    programme: "off-the-street-back-to-school",
    categories: ["Education"],
    accent: "green",
    summary:
      "Help a child get an education by donating to our Off the Street, Back to School scholarship program.",
    body: rich(
      p(
        "Help a child get an education by donating to our off the street, back to school scholarship program.",
      ),
      p("Your donation of $25 a month will help get a child off the street."),
    ),
    heroImage: heroImg(
      "campaign.off-the-street-back-to-school.hero",
      "A smiling pupil in school uniform holding new exercise books",
      "Scholarship beneficiary at school; consent required.",
    ),
    gallery: [
      cardImg(
        "campaign.off-the-street-back-to-school.gallery-1",
        "Scholarship pupils in their classroom in Nigeria",
      ),
      cardImg(
        "campaign.off-the-street-back-to-school.gallery-2",
        "A Bread of Hope volunteer delivering school supplies",
      ),
    ],
    goalAmount: 18000,
    presetAmount: 25,
    seo: {
      title: "Off The Street, Back To School",
      description:
        "Help a child in Nigeria get an education with a scholarship from the Off the Street, Back to School program.",
    },
    todos: [
      confirmStatus("active"),
      {
        field: "presetAmount",
        note: 'Pre-filled at $25 from the home page line "Your donation of $25 a month will help get a child off the street". Confirm.',
      },
      openingBalance,
    ],
  },
  {
    slug: "help-us-build-the-hopefull-app",
    legacySlug: "help-us-build-the-hopefull-app-2",
    title: "Help us build the HopeFull app",
    status: "active",
    programme: "hopefull",
    categories: ["Feeding Program"],
    accent: "orange",
    summary:
      "Help fund the HopeFull app, which connects hungry children in Dayton, Ohio with surplus food and essential resources.",
    body: rich(
      p(
        "HopeFull is a transformative initiative by Bread of Hope, designed to address the critical issue of food insecurity among children and youths in Ohio’s underserved communities and food deserts. Through an innovative mobile app, HopeFull connects vulnerable populations with essential foods and resources, leveraging technology to bridge the gap between surplus food supplies and those in dire need.",
      ),
      p("Your $10 donation on HopeFull will help feed a child."),
    ),
    heroImage: heroImg(
      "campaign.help-us-build-the-hopefull-app.hero",
      "The HopeFull app on a phone held above a table of fresh food",
      "App mock-up with real food context; HopeFull purple brand colour welcome.",
    ),
    gallery: [
      cardImg(
        "campaign.help-us-build-the-hopefull-app.gallery-1",
        "HopeFull app logo",
      ),
      cardImg(
        "campaign.help-us-build-the-hopefull-app.gallery-2",
        "Volunteers sorting donated food in Dayton",
      ),
    ],
    goalAmount: 5500,
    seo: {
      title: "Help us build the HopeFull app",
      description:
        "Help fund the HopeFull app, connecting hungry children in Dayton, Ohio with surplus food and resources.",
    },
    todos: [
      confirmStatus("active"),
      {
        field: "status",
        note: "If the app has already launched, this campaign may need new wording or closing.",
      },
      openingBalance,
    ],
  },
  {
    slug: "hope-tour-2025",
    legacySlug: "hope-tour2025",
    title: "Support our 2025 Hope Tour",
    status: "closed",
    programme: "hope-tour",
    categories: ["Missions"],
    accent: "green",
    summary:
      "Support our annual Hope Tour, travelling to impoverished communities worldwide to assist children.",
    body: rich(
      p(
        "We travel to impoverished communities worldwide every year to assist children. Our objective next year is to serve 20,000 children in underserved communities.",
      ),
    ),
    heroImage: heroImg(
      "campaign.hope-tour-2025.hero",
      "Hope Tour volunteers with a crowd of children in a West African community",
      "Hope Tour group shot outdoors.",
    ),
    gallery: [
      cardImg(
        "campaign.hope-tour-2025.gallery-1",
        "Hope Tour team distributing school and hygiene supplies",
      ),
      cardImg(
        "campaign.hope-tour-2025.gallery-2",
        "Children celebrating at a Hope Tour street party",
      ),
    ],
    goalAmount: 30000,
    seo: {
      title: "Support our 2025 Hope Tour",
      description:
        "Support Bread of Hope's annual Hope Tour to children in underserved communities worldwide.",
    },
    todos: [
      confirmStatus("closed"),
      {
        field: "status",
        note: "Should this be replaced by a campaign for the next Hope Tour? Supply dates and goal if so.",
      },
      {
        field: "body",
        note: '"Next year … 20,000 children" is relative to when it was written. Confirm or rewrite.',
      },
      openingBalance,
    ],
  },
  {
    slug: "breakfast-and-a-book-summer-program",
    legacySlug: "breakfast-and-a-book-summer-program-2",
    title: "Breakfast and a Book Summer Program",
    status: "closed",
    categories: ["Feeding Program"],
    accent: "green",
    summary:
      "Saturday breakfast and a free book for children at Greene County Library from June to August.",
    body: rich(
      p(
        "Help support our summer program with the Greene County Library’s Breakfast and a Book Summer Program. The program provides Saturday breakfast and a free book to children from June to August.",
      ),
    ),
    heroImage: heroImg(
      "campaign.breakfast-and-a-book-summer-program.hero",
      "Children eating breakfast and reading picture books at Greene County Library in Fairborn, Ohio",
      "Breakfast and a Book at the Fairborn library branch, June 2024.",
    ),
    gallery: [
      cardImg(
        "campaign.breakfast-and-a-book-summer-program.gallery-1",
        "Volunteers serving breakfast at the library",
      ),
      cardImg(
        "campaign.breakfast-and-a-book-summer-program.gallery-2",
        "A child choosing a free book",
      ),
    ],
    goalAmount: 1000,
    startDate: "2024-06-01",
    endDate: "2024-08-31",
    seo: {
      title: "Breakfast and a Book Summer Program",
      description:
        "Saturday breakfast and a free book for children at Greene County Library in Fairborn, Ohio.",
    },
    todos: [
      confirmStatus("closed"),
      {
        field: "goalAmount",
        note: 'Campaign goal is $1,000, but the Careers page says "We need $3800 for our Breakfast and a book summer program". Confirm.',
      },
      {
        field: "startDate",
        note: 'Dates inferred from "June to August" and the 1 June 2024 event. Confirm, and whether the programme will run again.',
      },
      openingBalance,
    ],
  },
  {
    slug: "summer-fundraising-campaign",
    legacySlug: "summer",
    title: "Summer Fundraising Campaign",
    status: "closed",
    categories: ["Campaign"],
    accent: "orange",
    summary:
      "Our summer fundraising campaign brought together several appeals to help us serve more children.",
    body: rich(
      p(
        "Our summer fundraising programs are different campaigns to help us serve more children.",
      ),
    ),
    heroImage: heroImg(
      "campaign.summer-fundraising-campaign.hero",
      "Children enjoying a summer outreach event with Bread of Hope volunteers",
      "Summer 2024 activity photo.",
    ),
    goalAmount: 15000,
    seo: {
      title: "Summer Fundraising Campaign",
      description:
        "Bread of Hope's summer fundraising campaign to help us serve more children.",
    },
    todos: [
      confirmStatus("closed"),
      {
        field: "body",
        note: 'The live campaign page has no description; the card excerpt is truncated ("…different campaigns to help us"). Ending completed as "serve more children". Please supply the real text and year (assumed Summer 2024).',
      },
      {
        field: "offlineRaisedAdjustment",
        note: "GiveWP showed $3,780 raised (25.2% of $15,000). Set to 0 here. Decide whether to import this as an opening balance.",
      },
    ],
  },
];
