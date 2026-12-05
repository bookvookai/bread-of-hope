import type { z } from "zod";
import type { partner } from "../schema";
import { logoImg } from "./_media";

/**
 * Home "Organization and Corporate Supporters" logo strip, plus Greene County
 * Libraries (Breakfast and a Book partner). Logos were images without alt
 * text, so names come from the audit (§3) and the home screenshot.
 * TODO(client): confirm each partner, its website and tier ("The Ark" is read
 * from the logo image only), and whether any are corporate supporters.
 */
export const partners: z.input<typeof partner>[] = [
  {
    slug: "school-of-power",
    name: "School of Power / Queen Belemzy Ministries",
    logo: logoImg("partner.school-of-power.logo", "School of Power logo"),
    tier: "organization",
    order: 1,
    todos: [
      {
        field: "partner",
        note: "Confirm this partner, its website, tier and logo file.",
      },
    ],
  },
  {
    slug: "step-in-doctors",
    name: "Step In Doctors",
    logo: logoImg("partner.step-in-doctors.logo", "Step In Doctors logo"),
    tier: "organization",
    order: 2,
    todos: [
      {
        field: "partner",
        note: "Confirm this partner, its website, tier and logo file.",
      },
    ],
  },
  {
    slug: "caring-partners-international",
    name: "Caring Partners International",
    logo: logoImg(
      "partner.caring-partners-international.logo",
      "Caring Partners International logo",
    ),
    tier: "organization",
    order: 3,
    todos: [
      {
        field: "partner",
        note: "Confirm this partner, its website, tier and logo file.",
      },
    ],
  },
  {
    slug: "nutrition4winners",
    name: "Nutrition4Winners",
    logo: logoImg("partner.nutrition4winners.logo", "Nutrition4Winners logo"),
    tier: "organization",
    order: 4,
    todos: [
      {
        field: "partner",
        note: "Confirm this partner, its website, tier and logo file.",
      },
    ],
  },
  {
    slug: "the-ark",
    name: "The Ark",
    logo: logoImg("partner.the-ark.logo", "The Ark logo"),
    tier: "organization",
    order: 5,
    todos: [
      {
        field: "partner",
        note: "Confirm this partner, its website, tier and logo file.",
      },
    ],
  },
  {
    slug: "greene-county-libraries",
    name: "Greene County Libraries",
    logo: logoImg(
      "partner.greene-county-libraries.logo",
      "Greene County Libraries logo",
    ),
    url: "https://greenelibrary.info/",
    description:
      "Partner for the Breakfast and a Book summer program in Fairborn, Ohio.",
    tier: "organization",
    order: 6,
    todos: [
      {
        field: "partner",
        note: "Confirm this partner, its website, tier and logo file.",
      },
    ],
  },
  {
    slug: "spherion",
    name: "Spherion Staffing & Recruiting",
    logo: logoImg(
      "partner.spherion.logo",
      "Spherion Staffing & Recruiting logo",
    ),
    url: "https://www.spherion.com/",
    description:
      "Corporate supporter (logo found in the Bread of Hope media archive).",
    tier: "corporate",
    order: 7,
    todos: [
      {
        field: "partner",
        note: "Found in the client's Drive archive (2024/05), not on the live site. Confirm Spherion is a current supporter and which office/franchise.",
      },
    ],
  },
];
