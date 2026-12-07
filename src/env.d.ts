declare namespace App {
  interface Locals {
    /** Gallery of the project being rendered (read by <Gallery /> in MDX). */
    gallery?: {
      src: import("astro").ImageMetadata;
      caption: string;
      alt: string;
    }[];
  }
}
