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
  tagline: "", // TODO: one sentence, validated by Diren (hidden while empty)
  /** Language of the content (see src/i18n). */
  locale: "en",
  links: {
    email: "", // TODO: public email, if any (hidden while empty)
    github: "https://github.com/edwin-noukpo",
    source: "", // TODO: URL of this site's repository, once it exists
    linkedin: "", // TODO: full LinkedIn profile URL (no invented link: it could point to a real person)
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
