import type { z } from "zod";
import type { programmeCategory } from "../schema";

export const programmeCategories: z.input<typeof programmeCategory>[] = [
  { slug: "school", title: "School" },
  { slug: "food", title: "Food" },
  { slug: "skills", title: "Skills" },
  { slug: "healthcare", title: "Healthcare" },
  { slug: "education", title: "Education" },
  { slug: "recreation", title: "Recreation" },
  { slug: "missions", title: "Missions" },
  { slug: "entrepreneurship", title: "Entrepreneurship" },
];
