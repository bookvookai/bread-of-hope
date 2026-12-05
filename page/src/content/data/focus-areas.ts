import type { z } from "zod";
import type { focusArea } from "../schema";
import { cardImg } from "./_media";

/** Home "We are Hope Dealers / What we do" carousel (also on /all-donations). */
export const focusAreas: z.input<typeof focusArea>[] = [
  {
    slug: "healthcare",
    title: "Healthcare",
    blurb: "We serve children by providing healthcare and intervention.",
    icon: "stethoscope",
    image: cardImg(
      "focus.healthcare",
      "A volunteer medic checking a young child during a Bread of Hope medical mission in Nigeria",
      "Medical mission or Hope Children's Clinic: a child being examined, faces visible with consent.",
      "4/3",
    ),
    href: "/programs/hope-medical-intervention",
    order: 1,
  },
  {
    slug: "skills",
    title: "Skills",
    blurb: "We serve children by providing access to skills and development.",
    icon: "laptop",
    image: cardImg(
      "focus.skills",
      "Students working on laptops at a TechXcite workshop",
      "TechXcite workshop: students engaged with laptops or a facilitator.",
      "4/3",
    ),
    href: "/programs/techxcite",
    order: 2,
  },
  {
    slug: "shelter",
    title: "Shelter",
    blurb: "We serve children by providing a safe-haven, and transition homes.",
    icon: "house-heart",
    image: cardImg(
      "focus.shelter",
      "Children smiling together in a safe, welcoming indoor space",
      "A safe-haven or transition home setting; avoid identifying vulnerable children without consent.",
      "4/3",
    ),
    order: 3,
  },
  {
    slug: "food",
    title: "Food",
    blurb: "We serve children through our various feeding programs.",
    icon: "utensils",
    image: cardImg(
      "focus.food",
      "Children receiving a breakfast of bread and a hot meal at a Hope Meal school",
      "Hope Meal Initiative or Breakfast and a Book: children eating, food clearly visible.",
      "4/3",
    ),
    href: "/programs/hope-meal-initiative",
    order: 4,
  },
  {
    slug: "education",
    title: "Education",
    blurb: "We serve children by giving them access to quality education.",
    icon: "graduation-cap",
    image: cardImg(
      "focus.education",
      "Pupils in school uniform in a classroom, supported by the Off the Street, Back to School programme",
      "Scholarship pupils in class or holding school supplies.",
      "4/3",
    ),
    href: "/programs/off-the-street-back-to-school",
    order: 5,
  },
];
