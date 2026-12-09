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
   * Short biography, one string per paragraph. Validated line by line by
   * Diren on 2026-12-09.
   */
  bio: [
    "I have always taken things apart to see how they work, then tried to build my own. That habit never left: today the objects are robots, circuits and software architectures.",
    "I did not arrive at Epitech with a head start in programming. I rebuilt my foundations, kept pushing, and completed my bachelor's cycle in 2026 with every credit validated. I work the same way in software and electronics: understand the system, sketch it, build it, test it, fix it.",
    "At TEKBOT Robotics, where I interned and will work as a work-study student from January 2027, I write the software that brings robots to life: C++ hardware drivers, ROS 2 integration and deployment on embedded boards. I am now strengthening my mathematics ahead of the master's cycle at Epitech Bénin, starting in January 2027. I also take on freelance projects for clients in Benin and abroad.",
    "My goal: build robots that matter, help African technology be recognised for what it can achieve, and pass on what I learn to the young engineers who come next.",
  ] as string[],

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
