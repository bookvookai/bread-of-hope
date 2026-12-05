import type { z } from "zod";
import type { impactStats as impactStatsSchema } from "../schema";

/**
 * One number per metric (REBUILD-PLAN §5.1). Every value conflicts somewhere on
 * the live site, so all are `unconfirmed` until the client signs them off.
 * Rule used: Home value if present, else the most specific / most recent figure.
 */
export const impactStats: z.input<typeof impactStatsSchema> = {
  stats: [
    {
      key: "childrenServed",
      label: "Children served",
      value: 18356,
      icon: "users",
      sourceNote:
        'Home counter 18,356; About page 16,151; Programs page "18000+". Using Home. Awaiting client.',
      showOn: ["home", "about", "impact", "programs"],
      unconfirmed: true,
    },
    {
      key: "childrenBackToSchool",
      label: "Children off the street and back in school",
      value: 355,
      icon: "school",
      sourceNote:
        'Live About page (Dec 2026) 355 "Children off the street"; Off the Street programme page and blog post 352; volunteer testimonial "over 300". Using 355, the latest About figure. Awaiting client.',
      showOn: ["about", "impact", "programs"],
      unconfirmed: true,
    },
    {
      key: "mealsServed",
      label: "Meals served",
      value: 5540,
      icon: "utensils",
      sourceNote:
        'Live About page (Dec 2026) 5,540 (earlier 4,875); Hope Meal Initiative programme page "Over 5000 meals served". Using the latest About figure. Awaiting client.',
      showOn: ["about", "impact"],
      unconfirmed: true,
    },
    {
      key: "hopeTourChildren",
      label: "Children reached on Hope Tours",
      value: 6000,
      suffix: "+",
      icon: "globe",
      sourceNote:
        'Hope Tour programme info bar "Over 6000 children impacted"; same page\'s impact story "over 5000 children across 12 countries". Not on Home; using 6000+ (info bar, appears to be the later edit). Awaiting client.',
      showOn: ["impact", "programs"],
      unconfirmed: true,
    },
    {
      key: "volunteers",
      label: "Volunteers",
      value: 102,
      icon: "hand-heart",
      sourceNote:
        'Home counter 102; Volunteers page "over 100 volunteers". Using Home. Awaiting client.',
      showOn: ["home", "volunteer", "impact"],
      unconfirmed: true,
    },
    {
      key: "countries",
      label: "Countries served",
      value: 13,
      icon: "map-pin",
      sourceNote:
        'Live About page (Dec 2026) 13 (earlier 12); Hope Tour page "12 countries"; volunteer testimonials mention trips through 9 and 10 African countries. Using the latest About figure. Awaiting client.',
      showOn: ["about", "impact"],
      unconfirmed: true,
    },
    {
      key: "fundsRaised",
      label: "Funds raised",
      value: 126700,
      prefix: "$",
      icon: "piggy-bank",
      sourceNote:
        "Home counter $126,700; the GiveWP campaign totals add up to only $3,780 (Summer Fundraising Campaign). Using Home, but this must be confirmed against real accounts before launch. Awaiting client.",
      showOn: ["home", "impact"],
      unconfirmed: true,
    },
    {
      key: "yearsServing",
      label: "Years of serving",
      value: 2,
      suffix: "+",
      icon: "calendar-heart",
      sourceNote:
        'Home badge "2+ Years of Serving"; About "over the past 2 years". Both written in 2024, so likely stale by now; the founding year is unknown. Using Home. Awaiting client (ideally give the founding year so this can be computed).',
      showOn: ["home", "about"],
      unconfirmed: true,
    },
    {
      key: "campaigns",
      label: "Total campaigns",
      value: 6,
      icon: "megaphone",
      sourceNote:
        'Home counter 6; there are 7 published donation forms ("Support all our programs" is not shown in grids). Using Home. Awaiting client.',
      showOn: ["home"],
      unconfirmed: true,
    },
    {
      key: "medicalMission",
      label: "People reached on our medical mission",
      value: 600,
      suffix: "+",
      icon: "stethoscope",
      sourceNote:
        'Hope Medical Intervention page: "Medical Mission that impacted over 600" and "provided critical care to over 600 individuals" (December, Kogi State; year not stated). Single source. Awaiting client (confirm year).',
      showOn: ["impact", "programs"],
      unconfirmed: true,
    },
  ],
};
