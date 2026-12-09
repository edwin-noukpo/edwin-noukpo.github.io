/**
 * Personal information and links, in one place.
 * Empty values are hidden on the site. Wrap a temporary placeholder in
 * invented() (src/data/invented.ts) so it can never be published.
 */
export const site = {
  /** Full name shown in the hero and on printed pages. */
  name: "Diren NOUKPO",
  /** Short name shown in the header (links back to the home page). */
  shortName: "Diren NOUKPO",
  /** Professional title under the name in the hero. */
  title: "Robotics & Mechatronics Engineer",
  /** One sentence about what you build (hero + default meta description). */
  tagline:
    "I build the software that makes robots move: from C++ hardware drivers to ROS 2 and AI running on real robots.",
  /** Language of the content (see src/i18n). */
  locale: "en",
  links: {
    email: "noukpodiren@gmail.com",
    /** International format, e.g. "+229 01 23 45 67 89" (hidden while empty). */
    whatsapp: "+229 01 57 17 24 15",
    github: "https://github.com/edwin-noukpo",
    source: "", // TODO: URL of this site's repository, once it exists
    linkedin: "https://www.linkedin.com/in/diren-noukpo-50b804324/",
    youtube: "https://www.youtube.com/@dirennoukpo",
    cv: "", // unused while cvs is empty; the header "CV" link uses cvs[0]
  },
  /**
   * CV versions offered by the "Download CV" button. One entry = a simple
   * button; two or more = a menu. Files live in public/. Example:
   *   { label: "CV — Robotics (EN)", file: "cv-robotics-en.pdf" },
   *   { label: "CV — Mécatronique (FR)", file: "cv-mecatronique-fr.pdf" },
   */
  // TODO: put the real PDFs in public/ and list them here (empty = no CV button).
  cvs: [] as { label: string; file: string }[],
};
