import type { z } from "zod";
import type { testimonial } from "../schema";

const consent = {
  field: "approved",
  note: "Needs client approval and the speaker's consent (name, photo) before publishing.",
};

/** One document per unique quote (§5.1 dedupe). All unapproved until the client signs off. */
export const testimonials: z.input<typeof testimonial>[] = [
  {
    id: "kehinde-daramola-hope-tour",
    quote:
      "Bread of Hope has been a transformative foundation in my life, offering me the chance to support underprivileged children via the Hope Tour Program. This unique opportunity allowed me to witness firsthand the significant impact we can have and to spread love to children across Africa. Our journey along the West African coast, traversing 9 countries, is an unforgettable experience, made possible by Bread of Hope's dedicated partners and donors. I'm grateful to be a part of this organization as a volunteer. Thank you, Bread of Hope.",
    person: "kehinde-daramola",
    descriptor: "Volunteer",
    context: "volunteer",
    approved: false,
    featuredOn: ["about", "careers"],
    todos: [
      consent,
      {
        field: "quote",
        note: 'Two versions exist. Kept the longer Careers version. The About version reads: "Bread of Hope is a life-changing foundation that gave me an opportunity to help underprivileged kids through the Hope Tour Program… Thank You, Bread of Hope, I am glad to be a volunteer". Pick one.',
      },
      {
        field: "descriptor",
        note: '"Volunteer" on About, "Architect" on Careers.',
      },
    ],
  },
  {
    id: "hamza-transformative-journey",
    quote:
      "Bread of Hope has been a transformative journey for me. As a volunteer, I have witnessed firsthand the incredible impact they have on underserved communities. It's an extraordinary nonprofit that offers a comprehensive range of services to at-risk youth. From providing shelter to offering educational programs and recreational activities, they empower young individuals to overcome adversity and thrive. I wholeheartedly support their mission and encourage others to get involved.",
    person: "hamza-sallau",
    descriptor: "Volunteer and State Coordinator",
    context: "volunteer",
    approved: false,
    featuredOn: ["about", "careers"],
    todos: [
      consent,
      {
        field: "person",
        note: 'Same quote attributed to "Hamza Sallau, Volunteer and State Coordinator" (About) and "Hamza Ibrahim, Student and State-Coordinator" (Careers). Confirm the speaker.',
      },
    ],
  },
  {
    id: "joel-elebiyo-hope-tour",
    quote:
      "Bread of Hope Inc. is an exceptional NGO that promotes education and welfare for children in Africa. Through their Hope Tour, I witnessed their unwavering dedication to empowering underprivileged children and making a positive impact. Their commitment to providing educational opportunities, healthcare, and fostering sustainable community partnerships is truly inspiring. I highly recommend supporting their cause and joining their efforts to uplift the lives of African children.",
    person: "joel-elebiyo",
    descriptor: "Entrepreneur and Volunteer",
    context: "volunteer",
    approved: false,
    featuredOn: ["about", "careers"],
    todos: [consent],
  },
  {
    id: "taiye-edeni-back-to-school",
    quote:
      "Bread of Hope is a global brand that supports children all over the world, especially in the area of education. With their off-the-street back-to-school campaign, they have helped over 300 children return to school, and this is done through personal contributions. I believe that with enough support, they will soon drastically reduce the rate of out-of-school children. They are highly recommended for your support and goodwill.",
    person: "taiye-edeni",
    descriptor: "Program Coordinator",
    context: "volunteer",
    approved: false,
    featuredOn: ["volunteer"],
    todos: [consent],
  },
  {
    id: "michael-okojie-hope-for-every-child",
    quote:
      "Bread of Hope is an amazing non-profit organization that has done so much. They have touched the lives of children and youth in so many ways, putting smiles, happiness, and joy in their faces, especially with the back-to-school initiative, which enrolls little children back in school, gives scholarships, and gives hope laptops to some youth to help them with their personal skills. Bread of Hope, you are the best; I know this, and I can say this anywhere, anytime, that with Bread of Hope (BOH), there is definitely hope for every child and youth out there.",
    person: "michael-okojie",
    descriptor: "Volunteer",
    context: "volunteer",
    approved: false,
    featuredOn: ["volunteer"],
    todos: [consent],
  },
  {
    id: "favor-adah-paul-ten-countries",
    quote:
      "I strongly recommend Bread of Hope Charities to every individual, organization, company, church, and institution, i.e. schools, for genuine contributions to human development, especially for the less privileged and underserved communities in the world. My decision to volunteer with Bread of Hope has been a transformative experience, one of the most rewarding choices I've made in my 10 years in the field of development work. Traveling to 10 African countries with the team leader and founder, Mrs. Vivian Elebiyo-Okojie, has given me an opportunity to see worse situations facing humanity in underdeveloped countries in West Africa.",
    person: "favor-adah-paul",
    descriptor: "Volunteer and State Coordinator",
    context: "volunteer",
    approved: false,
    featuredOn: ["volunteer"],
    todos: [consent],
  },
  {
    id: "hanny-classic-smiles-across-africa",
    quote:
      "Bread of Hope has helped put smiles on the lives of young children across Africa. I have seen Bread of Hope help young children get enrolled in schools and foot all the bills. They deserve to be recognized for this benevolence. God bless all the team at Bread of Hope.",
    name: "Hanny Classic",
    descriptor: "Student",
    context: "beneficiary",
    approved: false,
    featuredOn: ["home"],
    todos: [
      consent,
      {
        field: "name",
        note: "Confirm this is a real person and the preferred name (may be a nickname).",
      },
      {
        field: "context",
        note: 'Speaker\'s relationship to Bread of Hope is unclear; set to "beneficiary" (community member). Confirm.',
      },
    ],
  },
  {
    id: "jessica-brown-hope-train",
    quote:
      "It has been a beautiful journey working on the Hope train. So many kids are on the streets, and I am being more empathetic and patient because of some stories surrounding their situation. We can't change the world at once, but we can do it one child at a time.",
    name: "Jessica Brown",
    descriptor: "Entrepreneur",
    context: "volunteer",
    approved: false,
    featuredOn: ["home"],
    todos: [
      consent,
      {
        field: "name",
        note: '"Jessica Brown" is also a common theme-demo name. Confirm this attribution is real.',
      },
    ],
  },
  {
    id: "shil-kenya",
    quote:
      "It's the best charity organization I have come across recently. They did a great job in September 2023 in Kenya.",
    name: "Shil",
    descriptor: "Kenya Resident",
    context: "beneficiary",
    approved: false,
    featuredOn: ["home"],
    todos: [
      consent,
      {
        field: "name",
        note: "Only a first name is given. Confirm attribution.",
      },
    ],
  },
  {
    id: "mike-benin-scholarship",
    quote:
      "Thank you Bread of Hope for coming to my community and giving me scholarship to stay in school.",
    name: "Mike",
    descriptor: "Student, Benin Republic",
    context: "beneficiary",
    approved: false,
    featuredOn: ["impact"],
    todos: [
      consent,
      {
        field: "approved",
        note: "Beneficiary is a child: guardian consent required before using a name or photo.",
      },
    ],
  },
  {
    id: "abdulkudus-bello-hope-is-the-spark",
    quote:
      "Hope is the spark children carry that lights up the darkest paths; when we guide and nurture them, we not only illuminate their individual futures but cast a radiant light that brightens the entire world, turning potential into progress for generations to come.",
    person: "abdulkudus-bello",
    descriptor: "TechXcite Program Lead",
    context: "leadership",
    approved: false,
    featuredOn: ["impact"],
    todos: [consent],
  },
  {
    id: "vivian-elebiyo-okojie-we-give-them-hope",
    quote:
      "Join us in our mission to transform lives through simple, and profound acts of a meal, an education, and healthcare. Together, we can create waves of change and bring smiles to millions of faces. Because when we serve a child, we don't just satisfy their hunger—we give them hope.",
    person: "vivian-elebiyo-okojie",
    descriptor: "Founder & CEO",
    context: "leadership",
    approved: false,
    featuredOn: ["impact"],
    todos: [consent],
  },
  {
    id: "vivian-elebiyo-okojie-restore-faith",
    quote:
      "Reaching out to street and homeless children is not just an act of charity; it's a profound opportunity to restore faith, ignite dreams, and foster a sense of belonging among those who have been pushed to the margins of society.",
    person: "vivian-elebiyo-okojie",
    descriptor: "Founder",
    context: "leadership",
    approved: false,
    featuredOn: ["give"],
    todos: [consent],
  },
  {
    id: "taiye-edeni-promise-of-tomorrow",
    quote:
      "Every child carries the promise of a brighter tomorrow; to nurture their dreams is to light the way for the whole world.",
    person: "taiye-edeni",
    descriptor: "Coordinator",
    context: "leadership",
    approved: false,
    featuredOn: ["impact"],
    todos: [consent],
  },
];
