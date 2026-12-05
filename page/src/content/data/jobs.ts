import type { z } from "zod";
import type { job } from "../schema";
import { rich, p, h2, ul } from "../rich";

const confirmOpen = {
  field: "status",
  note: "Listed on the live Careers page with no posted date. Confirm the role is still open.",
};
const confirmApply = {
  field: "applyTarget",
  note: '"Apply now" had no working target on the live site. Using hello@breadhopelife.org; confirm the address (or switch to a form).',
};

/** The 4 roles from /careers/. */
export const jobs: z.input<typeof job>[] = [
  {
    slug: "program-manager-hopefull",
    title: "Program Manager",
    employmentType: "part-time",
    location: "Beavercreek, Ohio (HopeFull program, Dayton)",
    summary:
      "Lead our HopeFull program in Dayton: grants, partnerships, fundraising, events and volunteers.",
    body: rich(
      p(
        "Join our team as a dedicated and passionate Program Manager for our HopeFull program located in Dayton. In this exciting and rewarding role, you will be responsible for seeking out and securing grants, building and maintaining strategic partnerships, coordinating fundraising efforts, organizing engaging events, and supervising a team of enthusiastic volunteers.",
      ),
      h2("Responsibilities"),
      ul(
        "Seek out and secure grants",
        "Build and maintain strategic partnerships",
        "Coordinate fundraising efforts",
        "Organize engaging events",
        "Supervise a team of volunteers",
      ),
    ),
    status: "open",
    applyMethod: "email",
    applyTarget: "hello@breadhopelife.org",
    todos: [
      confirmOpen,
      confirmApply,
      {
        field: "body",
        note: 'Is this role paid or voluntary? The Careers page says "We are a volunteer-run organization."',
      },
    ],
  },
  {
    slug: "international-program-manager",
    title: "International Program Manager",
    employmentType: "full-time",
    location:
      "Beavercreek, Ohio (extensive travel to Nigeria and other African countries)",
    summary:
      "Travel extensively to Nigeria and other African countries to lead our work in slum communities.",
    body: rich(
      p(
        "Seeking a candidate who can travel extensively to Nigeria and other African countries to serve in slum communities. Join our team now!",
      ),
      h2("Requirements"),
      ul(
        "Able to travel extensively to Nigeria and other African countries",
        "Fluency in Yoruba, English, and Hausa",
        "Experience in slum communities",
        "A degree in International Relations and a master's in either Humanitarian or International Relations",
      ),
    ),
    status: "open",
    applyMethod: "email",
    applyTarget: "hello@breadhopelife.org",
    todos: [
      confirmOpen,
      confirmApply,
      {
        field: "body",
        note: "Degree requirements look strict and possibly stale. Confirm before republishing.",
      },
    ],
  },
  {
    slug: "social-media-intern",
    title: "Social Media Intern",
    employmentType: "remote",
    location: "Remote (Bread of Hope, Beavercreek, Ohio)",
    summary:
      "Create engaging content and help manage our Facebook, Instagram, X and LinkedIn accounts.",
    body: rich(
      p(
        "We are currently looking for a skilled social media intern who can join our team and help manage our online presence. In this role, you will be responsible for creating engaging content and managing our Facebook, Instagram, X, and LinkedIn accounts. You'll have the opportunity to work alongside our experienced social media manager and gain valuable insights into the world of social media marketing.",
      ),
      h2("What you'll do"),
      ul(
        "Create engaging content",
        "Manage our Facebook, Instagram, X and LinkedIn accounts",
        "Work alongside our social media manager",
      ),
    ),
    status: "open",
    applyMethod: "email",
    applyTarget: "hello@breadhopelife.org",
    todos: [
      confirmOpen,
      confirmApply,
      {
        field: "employmentType",
        note: 'Live tag is "Remote"; it is an internship. The schema allows one type only.',
      },
    ],
  },
  {
    slug: "media-intern",
    title: "Media Intern",
    employmentType: "flexible",
    location: "Beavercreek, Ohio",
    summary:
      "Photograph and film our events, tell compelling stories and create content for our YouTube channel.",
    body: rich(
      p(
        "As an intern, you will be responsible for assisting with photography and videography at our events, collaborating with our team to share engaging and compelling stories, and generating exciting and innovative content for our YouTube page. If you have a passion for photography, videography, and content creation, we encourage you to apply today!",
      ),
      h2("What you'll do"),
      ul(
        "Assist with photography and videography at our events",
        "Collaborate with our team to share engaging and compelling stories",
        "Generate exciting and innovative content for our YouTube channel",
      ),
    ),
    status: "open",
    applyMethod: "email",
    applyTarget: "hello@breadhopelife.org",
    todos: [
      confirmOpen,
      confirmApply,
      {
        field: "employmentType",
        note: 'Live tag is "Flexible"; it is an internship. The schema allows one type only.',
      },
    ],
  },
];
