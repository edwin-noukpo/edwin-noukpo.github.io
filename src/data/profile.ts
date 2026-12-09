/**
 * Content of the About page and the home hero photo (spec §5.1, §5.5).
 * Empty values are hidden on the site.
 */
import type { ImageMetadata } from "astro";

import portrait from "../assets/portrait.jpg";

const photo: ImageMetadata | undefined = portrait;

export const profile = {
  photo,
  /** Alternative text of the photo. Required as soon as `photo` is set. */
  photoAlt: "Portrait of Diren in a blue T-shirt, against a white background.",

  /**
   * Short biography, 5 to 8 lines, one string per paragraph. Draft based on
   * your own writing, not yet validated line by line.
   */
  bio: [] as string[], // TODO: validated line by line by Diren (section hidden while empty)

  /** Fields of work (spec §5.5). */
  domains: [
    "Robotics",
    "Embedded systems",
    "Electronics",
    "Control",
    "Artificial intelligence",
  ],

  /** Education, most recent first. Experience comes from src/content/experience. */
  // Sources: Epitech semester reports (S1–S6) and Diren's LinkedIn
  // (degree title); master start date given by Diren on 2026-12-09.
  education: [
    {
      title: "Master cycle — starting January 2027",
      school: "Epitech Bénin",
      period: "2027 –",
    },
    {
      title: "Bachelor of Engineering, Computer Engineering — 180/180 credits",
      school: "Epitech Bénin",
      period: "2023 – 2026",
    },
  ] as { title: string; school: string; period: string }[],
};
