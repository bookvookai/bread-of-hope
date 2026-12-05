import type { z } from "zod";
import type { person } from "../schema";
import { personImg } from "./_media";

/** One document per real person across About, Volunteers, Impact Report, Careers (§5.1). */
export const people: z.input<typeof person>[] = [
  {
    slug: "vivian-elebiyo-okojie",
    name: "Vivian Elebiyo-Okojie",
    photo: personImg("vivian-elebiyo-okojie", "Vivian Elebiyo-Okojie"),
    roles: [{ title: "Founder & CEO", current: true }],
    groups: ["leadership"],
    showOnTeamPage: true,
    order: 1,
    todos: [
      {
        field: "roles",
        note: 'Shown as "Founder" (About) and "Founder & CEO" (Impact Report). Using "Founder & CEO".',
      },
      { field: "bio", note: "Please supply a short bio." },
    ],
  },
  {
    slug: "taiye-edeni",
    name: "Taiye Edeni",
    photo: personImg("taiye-edeni", "Taiye Edeni"),
    roles: [{ title: "Program Director", current: true }],
    groups: ["leadership", "coordinator"],
    showOnTeamPage: true,
    order: 2,
    todos: [
      {
        field: "roles",
        note: 'Appears as "Program Director" (About), "National Coordinator" (Volunteers), "Program Coordinator" (Volunteers testimonial) and "Co-ordinator" (Impact Report). Using the most senior, "Program Director". Confirm.',
      },
    ],
  },
  {
    slug: "abdulkudus-bello",
    name: "Abdulkudus Bello",
    photo: personImg("abdulkudus-bello", "Abdulkudus Bello"),
    roles: [
      { title: "TechXcite Program Lead", unit: "TechXcite", current: true },
    ],
    groups: ["leadership", "coordinator"],
    showOnTeamPage: true,
    order: 3,
    todos: [
      {
        field: "roles",
        note: '"TechXcite Coordinator" (About) vs "TechXcite Program Lead" (Impact Report). Using "Program Lead". Confirm.',
      },
      {
        field: "name",
        note: 'Written "Bello Abdulkudus" on the Impact Report page. Confirm the preferred name order.',
      },
    ],
  },
  {
    slug: "gibson-okojie",
    name: "Gibson Okojie",
    photo: personImg("gibson-okojie", "Gibson Okojie"),
    roles: [{ title: "Board Member", current: true }],
    groups: ["board"],
    showOnTeamPage: true,
    order: 4,
  },
  {
    slug: "joel-elebiyo",
    name: "Joel Elebiyo",
    photo: personImg("joel-elebiyo", "Joel Elebiyo"),
    roles: [{ title: "Volunteer & Design Lead", current: true }],
    groups: ["volunteer"],
    showOnTeamPage: true,
    order: 5,
    todos: [
      {
        field: "roles",
        note: '"Volunteer & Design Lead" (Volunteers), "Board Member" (older duplicate /volunteerss/ page), "Volunteer" (About testimonial), "Entrepreneur and Volunteer" (Careers testimonial). Using the current Volunteers page title. Is Joel also on the board?',
      },
    ],
  },
  {
    slug: "kehinde-daramola",
    name: "Kehinde Daramola",
    photo: personImg("kehinde-daramola", "Kehinde Daramola"),
    roles: [{ title: "Volunteer", current: true }],
    groups: ["volunteer"],
    showOnTeamPage: true,
    order: 6,
    todos: [
      {
        field: "roles",
        note: 'Listed as "Volunteer"; the Careers testimonial describes them as "Architect" (occupation). Confirm the title to show.',
      },
    ],
  },
  {
    slug: "ayodeji-atta",
    name: "Ayodeji Atta",
    photo: personImg("ayodeji-atta", "Ayodeji Atta"),
    roles: [{ title: "Videographer/Photographer", current: true }],
    groups: ["volunteer"],
    showOnTeamPage: true,
    order: 7,
  },
  {
    slug: "ali-abdullahi",
    name: "Ali Abdullahi",
    photo: personImg("ali-abdullahi", "Ali Abdullahi"),
    roles: [{ title: "State Coordinator", current: true }],
    groups: ["coordinator"],
    showOnTeamPage: true,
    order: 8,
    todos: [
      {
        field: "roles",
        note: 'Which state? (Shown only as "State Co-ordinator".)',
      },
    ],
  },
  {
    slug: "hamza-sallau",
    name: "Hamza Sallau",
    photo: personImg("hamza-sallau", "Hamza Sallau"),
    roles: [{ title: "State Coordinator", current: true }],
    groups: ["coordinator", "volunteer"],
    showOnTeamPage: false,
    order: 9,
    todos: [
      {
        field: "name",
        note: 'The same testimonial is attributed to "Hamza Sallau, Volunteer and State Coordinator" (About) and "Hamza Ibrahim, Student and State-Coordinator" (Careers). Using "Hamza Sallau". Confirm the correct surname.',
      },
      {
        field: "showOnTeamPage",
        note: "Not in any team grid on the live site. Show on the team page?",
      },
    ],
  },
  {
    slug: "favor-adah-paul",
    name: "Favor Adah Paul",
    photo: personImg("favor-adah-paul", "Favor Adah Paul"),
    roles: [{ title: "State Coordinator", current: true }],
    groups: ["coordinator", "volunteer"],
    showOnTeamPage: false,
    order: 10,
    todos: [
      {
        field: "showOnTeamPage",
        note: 'Only appears as a testimonial ("Volunteer and State Coordinator"). Show on the team page?',
      },
    ],
  },
  {
    slug: "michael-okojie",
    name: "Michael Okojie",
    photo: personImg("michael-okojie", "Michael Okojie"),
    roles: [{ title: "Volunteer", current: true }],
    groups: ["volunteer"],
    showOnTeamPage: false,
    order: 11,
    todos: [
      {
        field: "showOnTeamPage",
        note: "Only appears as a testimonial. Show on the team page?",
      },
    ],
  },
];
