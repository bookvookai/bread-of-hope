import type { z } from "zod";
import type { galleryAlbum } from "../schema";
import { cardImg } from "./_media";

const cover = (slug: string, alt: string, brief?: string) =>
  cardImg(`gallery.${slug}.cover`, alt, brief, "4/3");

/**
 * The 9 gallery tiles (title + location). Each is a single photo today; they
 * become albums so the client can add more images.
 */
export const galleryAlbums: z.input<typeof galleryAlbum>[] = [
  {
    slug: "hope-tour-2022-benin-republic",
    title: "Hope Tour 2022",
    location: "Benin Republic",
    date: "2022",
    programme: "hope-tour",
    coverImage: cover(
      "hope-tour-2022-benin-republic",
      "Hope Tour 2022 volunteers with children in Benin Republic",
      "Best photo from the 2022 Benin Republic stop; supply more for the album.",
    ),
    order: 1,
  },
  {
    slug: "hospital-refurbishment-kogi-state",
    title: "Hospital Refurbishment",
    location: "Kogi State, Nigeria",
    programme: "hope-medical-intervention",
    coverImage: cover(
      "hospital-refurbishment-kogi-state",
      "The refurbished community hospital in Kogi State, Nigeria",
      "Before/after shots of the hospital refurbishment welcome.",
    ),
    order: 2,
  },
  {
    slug: "medical-mission-kogi-state",
    title: "Medical Mission",
    location: "Kogi State, Nigeria",
    programme: "hope-medical-intervention",
    coverImage: cover(
      "medical-mission-kogi-state",
      "Volunteer clinicians treating patients during the medical mission in Kogi State",
    ),
    order: 3,
  },
  {
    slug: "children-of-the-slum-movie-day",
    title: "Children of the Slum: Movie Day",
    // Live subtitle was "Movie Day"; location from the programme page (Makoko children's outing).
    location: "Makoko, Lagos",
    programme: "children-of-the-slum",
    coverImage: cover(
      "children-of-the-slum-movie-day",
      "Children from Makoko on their Children of the Slum movie day outing",
    ),
    order: 4,
  },
  {
    slug: "children-of-the-slum-makoko-lagos",
    title: "Children of the Slum",
    location: "Makoko, Lagos",
    programme: "children-of-the-slum",
    coverImage: cover(
      "children-of-the-slum-makoko-lagos",
      "Children in the waterfront community of Makoko, Lagos",
    ),
    order: 5,
  },
  {
    slug: "hope-tour-2022-gambia",
    title: "Hope Tour 2022",
    location: "Gambia",
    date: "2022",
    programme: "hope-tour",
    coverImage: cover(
      "hope-tour-2022-gambia",
      "Hope Tour 2022 team with children in The Gambia",
    ),
    order: 6,
  },
  {
    slug: "hope-tour-2023-kenya",
    title: "Hope Tour 2023",
    location: "Kenya",
    date: "2023",
    programme: "hope-tour",
    coverImage: cover(
      "hope-tour-2023-kenya",
      "Hope Tour 2023 volunteers with children in Kenya",
    ),
    order: 7,
  },
  {
    slug: "techxcite-abuja",
    title: "TechXcite",
    location: "Abuja, Nigeria",
    programme: "techxcite",
    coverImage: cover(
      "techxcite-abuja",
      "Students taking part in a TechXcite workshop in Abuja",
    ),
    order: 8,
  },
  {
    slug: "child-education",
    title: "Child Education",
    // Live subtitle was "Charity" (not a place). TODO(client): supply location and programme.
    location: "",
    coverImage: cover(
      "child-education",
      "Children learning in a classroom supported by Bread of Hope",
    ),
    order: 9,
    todos: [
      {
        field: "location",
        note: 'Live subtitle was "Charity" (not a place). Supply the location and programme.',
      },
    ],
  },
];
