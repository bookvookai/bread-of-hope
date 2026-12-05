import type { z } from "zod";
import type { siteSettings as siteSettingsSchema } from "../schema";

export const siteSettings: z.input<typeof siteSettingsSchema> = {
  orgName: "Bread of Hope Inc.",
  shortName: "Bread of Hope",
  tagline: "Feeding the body, soul, and spirit.",
  description:
    "Bread of Hope empowers children in underserved communities to reach their full potential. We provide access to nutritious food, quality education, and safe shelter while fostering their emotional resilience and spiritual growth.",
  logo: {
    light: {
      slot: "site.logo.light",
      alt: "Bread of Hope",
      aspect: "3/2",
      kind: "logo",
      minWidth: 600,
      brief:
        "Full-colour horizontal logo for light backgrounds (SVG preferred).",
    },
    dark: {
      slot: "site.logo.dark",
      alt: "Bread of Hope",
      aspect: "3/2",
      kind: "logo",
      minWidth: 600,
      brief:
        "Reversed (white) horizontal logo for dark backgrounds (SVG preferred).",
    },
  },
  mainNav: [
    {
      label: "About",
      href: "/about",
      children: [
        {
          label: "About",
          href: "/about",
          description: "Our story, mission, vision and values.",
        },
        {
          label: "Team",
          href: "/about#team",
          description:
            "Meet the Hope Dealers: leadership, board and coordinators.",
        },
        {
          label: "Impact",
          href: "/impact",
          description:
            "Our numbers, impact reports and stories from the field.",
        },
      ],
    },
    {
      label: "Our Work",
      href: "/programs",
      children: [
        {
          label: "Programs",
          href: "/programs",
          description:
            "Food, education, healthcare, skills and missions programmes.",
        },
        {
          label: "Events",
          href: "/events",
          description: "Upcoming and past events, tours and workshops.",
        },
        {
          label: "Gallery",
          href: "/gallery",
          description: "Photos from Hope Tours, medical missions and more.",
        },
      ],
    },
    {
      label: "Get Involved",
      href: "/get-involved/volunteer",
      children: [
        {
          label: "Volunteer",
          href: "/get-involved/volunteer",
          description:
            "Become a Hope Dealer and serve children in your community.",
        },
        {
          label: "Partner",
          href: "/get-involved/partner",
          description: "Partner with us as an organisation, school or company.",
        },
        {
          label: "Careers",
          href: "/careers",
          description: "Open roles and internships at Bread of Hope.",
        },
      ],
    },
    { label: "News", href: "/news" },
    { label: "Contact", href: "/contact" },
  ],
  primaryCta: { label: "Donate", href: "/donate" },
  footerColumns: [
    {
      title: "Links",
      links: [
        { label: "Our programs", href: "/programs" },
        { label: "About us", href: "/about" },
        { label: "Contact", href: "/contact" },
        { label: "Gallery", href: "/gallery" },
        { label: "Events", href: "/events" },
      ],
    },
    {
      title: "Bread of Hope",
      links: [
        { label: "HopeFull App", href: "/programs/hopefull" },
        {
          label: "Off the Street, Back to School",
          href: "/programs/off-the-street-back-to-school",
        },
        {
          label: "Breakfast and a Book",
          href: "/campaigns/breakfast-and-a-book-summer-program",
        },
        { label: "Give them education", href: "/give" },
        { label: "Start a fundraiser", href: "/contact" },
      ],
    },
    {
      title: "Get involved",
      links: [
        { label: "Volunteer", href: "/get-involved/volunteer" },
        { label: "Partner with us", href: "/get-involved/partner" },
        { label: "Careers", href: "/careers" },
        { label: "News", href: "/news" },
      ],
    },
    {
      title: "Legal",
      links: [
        { label: "Privacy policy", href: "/privacy" },
        { label: "Terms of use", href: "/terms" },
        { label: "Donation policy", href: "/donation-policy" },
      ],
    },
  ],
  footerBlurb:
    "Reach children globally and give hope. Based in Beavercreek, Ohio, United States of America.",
  contact: {
    emails: [
      { label: "General enquiries", address: "hello@breadhopelife.org" },
      { label: "Volunteering", address: "volunteer@breadhopelife.org" },
    ],
    phones: [
      { label: "United States", number: "+1 (937) 999-7439", country: "US" },
      { label: "Nigeria", number: "+234 818 692 0365", country: "NG" },
    ],
    address: {
      lines: ["70 Birch Alley", "Suite 240"],
      city: "Beavercreek",
      region: "OH",
      postalCode: "45440",
      country: "United States",
    },
    mapQuery: "70 Birch Alley Suite 240, Beavercreek, OH 45440",
  },
  socials: [
    {
      platform: "facebook",
      handle: "breadofhopefdn",
      url: "https://www.facebook.com/breadofhopefdn",
    },
    {
      platform: "instagram",
      handle: "breadofhopefdn",
      url: "https://www.instagram.com/breadofhopefdn",
    },
    {
      platform: "x",
      handle: "breadofhopefdn",
      url: "https://x.com/breadofhopefdn",
    },
    {
      platform: "youtube",
      handle: "@breadofhopeTV",
      url: "https://www.youtube.com/@breadofhopeTV",
    },
    {
      platform: "linkedin",
      handle: "bread-of-hope-inc",
      url: "https://www.linkedin.com/company/bread-of-hope-inc",
    },
  ],
  legal: {
    statement:
      "Bread of Hope | BOH-USA is a recognized 501(c)(3) not-for-profit organization by the IRS.",
    ein: "88-0791190",
    foreignRegistration: "SCUML RN: SC 151415128",
  },
  newsletter: {
    heading: "Sign up to receive news and updates.",
    body: "Subscribe to our newsletter for stories from the field, upcoming events and ways to help.",
  },
  todos: [
    {
      field: "orgName",
      note: 'Confirm the exact legal name ("Bread of Hope Inc." vs "BOH-USA") for receipts and the footer.',
    },
    {
      field: "newsletter",
      note: "Confirm newsletter provider and where sign-ups should go (the current Elementor form destination is unknown).",
    },
    {
      field: "contact.phones",
      note: "Confirm both phone numbers are current and which should appear in the header on mobile.",
    },
    {
      field: "socials",
      note: "LinkedIn link was not shown on the live site; confirm linkedin.com/company/bread-of-hope-inc is the official page.",
    },
  ],
};
