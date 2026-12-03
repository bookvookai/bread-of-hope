import type { z } from "zod";
import type { postCategory } from "../schema";

export const postCategories: z.input<typeof postCategory>[] = [
  { slug: "education", title: "Education" },
  { slug: "food", title: "Food" },
  { slug: "nutrition", title: "Nutrition" },
  { slug: "technology", title: "Technology" },
];
