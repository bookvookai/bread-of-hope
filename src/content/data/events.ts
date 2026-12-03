import type { z } from "zod";
import type { event } from "../schema";
import { rich, p, a } from "../rich";
import { cardImg } from "./_media";

const eventImg = (slug: string, alt: string, brief?: string) =>
  cardImg(`event.${slug}.image`, alt, brief);

/** The 5 Events Calendar entries (all in 2024, all past). Times are local wall-clock. */
export const events: z.input<typeof event>[] = [
  {
    slug: "breakfast-and-a-book-2024",
    legacySlug: "breakfastandabook",
    title: "Breakfast and a Book – Summer Program",
    start: "2024-06-01T12:00",
    end: "2024-06-01T13:00",
    timezone: "America/New_York",
    venue: {
      name: "Greene County Library, Fairborn branch",
      address: "1 E Main St",
      city: "Fairborn",
      region: "OH",
      country: "United States",
    },
    organizer: "Greene County Libraries",
    category: "Feeding Program",
    summary:
      "A nutritious breakfast and a free, age-appropriate book for children, fostering a love of reading and good nutrition.",
    body: rich(
      p(
        "“Breakfast and a Book” is more than just a meal; it’s an experience aimed at fostering a love of reading while emphasizing the importance of a healthy breakfast. Each event will provide children with a nutritious morning meal accompanied by a wide selection of age-appropriate books. The goal is to create a fun and engaging environment where children can explore the joy of reading and the benefits of good nutrition.",
      ),
      p(
        "Organised with ",
        a("Greene County Libraries", "https://greenelibrary.info/"),
        ", (937) 878-9383.",
      ),
    ),
    image: eventImg(
      "breakfast-and-a-book-2024",
      "Children eating breakfast and reading books at the Fairborn library",
      "Breakfast and a Book, Fairborn, June 2024.",
    ),
    externalUrl: "https://greenelibrary.info/",
    seo: {
      title: "Breakfast and a Book – Summer Program 2024",
      description:
        "Breakfast and a free book for children at Greene County Library in Fairborn, Ohio.",
    },
    todos: [
      {
        field: "start",
        note: "Listed as 12:00–1:00 pm, which is unusual for a breakfast (the blog says Saturday mornings). The calendar export used UTC; confirm the real local time.",
      },
      {
        field: "venue.name",
        note: 'Page only says "Fairborn"; name taken from the blog ("the Fairborn library branch"). Confirm the branch name.',
      },
    ],
  },
  {
    slug: "innovatex-2024",
    legacySlug: "innovatex",
    title: "InnovateX",
    start: "2024-06-15T09:00",
    end: "2024-06-15T17:00",
    timezone: "Africa/Lagos",
    venue: {
      city: "",
      country: "Nigeria",
    },
    category: "Tech",
    summary:
      "Ignite your ideas, fuel your dreams! Connect with visionaries and gain insights and tools to transform your ideas into reality.",
    body: rich(
      p("Ignite your ideas, fuel your dreams!"),
      p(
        "Connect with visionaries and gain insights and tools to transform your ideas into reality.",
      ),
      p(
        "Registration was via ",
        a("bit.ly/INNOVATEX", "https://bit.ly/INNOVATEX"),
        ". Follow ",
        a("@boh_innovatex", "https://www.instagram.com/boh_innovatex/"),
        " on Instagram.",
      ),
    ),
    image: eventImg(
      "innovatex-2024",
      "Young innovators collaborating at the InnovateX event",
      "InnovateX, June 2024.",
    ),
    registrationUrl: "https://bit.ly/INNOVATEX",
    relatedProgramme: "innovatex",
    todos: [
      {
        field: "venue",
        note: "No venue on the live page. Timezone Africa/Lagos comes from the calendar export; country assumed Nigeria. Supply the venue and city.",
      },
      {
        field: "registrationUrl",
        note: "Event is past; the bit.ly link may be dead. Keep or remove?",
      },
    ],
  },
  {
    slug: "techxcite-nigeria-2024",
    legacySlug: "techxcitenigeria",
    title: "TechXcite Nigeria",
    start: "2024-07-25T10:00",
    end: "2024-07-27T17:00",
    timezone: "Africa/Lagos",
    venue: { city: "Abuja", region: "FCT", country: "Nigeria" },
    organizer: "TechXcite",
    category: "Seminars",
    summary: "Join students across Nigeria for a 3-day tech seminar in Abuja.",
    body: rich(
      p("Join students across Nigeria for a 3-day tech seminar in Abuja."),
      p(
        "Part of Bread of Hope’s TechXcite programme, which brings hands-on sessions in software development, coding, robotics and digital media to students from underserved communities.",
      ),
    ),
    image: eventImg(
      "techxcite-nigeria-2024",
      "Students at the TechXcite seminar in Abuja",
      "TechXcite Abuja, July 2024.",
    ),
    relatedProgramme: "techxcite",
    todos: [
      {
        field: "externalUrl",
        note: "The live event website was a theme placeholder link; omitted. Supply a real link if there is one.",
      },
      {
        field: "venue",
        note: 'Only "Abuja" is known. Supply the venue name and address.',
      },
    ],
  },
  {
    slug: "hope-tour-2024",
    legacySlug: "hopetour2024",
    title: "Hope Tour 2024",
    start: "2024-09-20T08:00",
    end: "2024-10-03T17:00",
    timezone: "America/New_York",
    venue: { city: "Dayton", region: "OH", country: "United States" },
    category: "Missions",
    summary:
      "Hope Tour 2024, our annual short-term mission trip to children in underserved communities, ran this fall.",
    body: rich(
      p("Hope Tour 2024 starts this Fall."),
      p(
        "Details and sign-up: ",
        a("tour.breadhopelife.org", "https://tour.breadhopelife.org"),
        ".",
      ),
    ),
    image: eventImg(
      "hope-tour-2024",
      "Hope Tour 2024 volunteers with children in a community they visited",
      "Hope Tour 2024 group photo.",
    ),
    registrationUrl: "https://tour.breadhopelife.org",
    relatedProgramme: "hope-tour",
    todos: [
      {
        field: "venue",
        note: "Live venue is Dayton, OH (probably the departure point). Which countries did Hope Tour 2024 visit? Timezone set to America/New_York to match the Dayton venue.",
      },
      {
        field: "body",
        note: "The live description is one line. Supply a short recap (countries, children reached).",
      },
    ],
  },
  {
    slug: "techxcite-dayton-2024",
    legacySlug: "techxcitedayton",
    title: "TechXcite Dayton",
    start: "2024-11-23T09:00",
    end: "2024-11-23T17:00",
    timezone: "America/New_York",
    venue: { city: "Dayton", region: "OH", country: "United States" },
    organizer: "TechXcite",
    category: "Seminars",
    summary:
      "A one-day TechXcite seminar in Dayton, Ohio with tech talks and hands-on sessions for young people.",
    body: rich(
      p(
        "TechXcite Dayton was a one-day seminar held on 23 November 2024 in Dayton, Ohio, as part of Bread of Hope’s TechXcite programme.",
      ),
      p(
        "Get ready to ignite your tech passion at the TechXcite Seminar, a one-day event packed with cutting-edge tech talks, interactive hands-on sessions, and much more! Whether you’re a tech enthusiast, a budding developer, or just curious about the latest in technology, TechXcite is the place to be.",
      ),
    ),
    image: eventImg(
      "techxcite-dayton-2024",
      "Young people at a hands-on session at TechXcite Dayton",
      "TechXcite Dayton, November 2024.",
    ),
    relatedProgramme: "techxcite",
    todos: [
      {
        field: "body",
        note: "The audit flagged this description as placeholder text; the crawled page carries the short real description used here. Please confirm and add a recap.",
      },
      {
        field: "venue",
        note: 'Only "Dayton, OH" is known. Supply the venue name and address.',
      },
    ],
  },
];
