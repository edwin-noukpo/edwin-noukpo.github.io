/**
 * All interface strings live here so a French version can be added later
 * (add an `fr` dictionary and enable the locale in astro.config.mjs).
 * Components must never hard-code user-facing text: use `t()`.
 */
export const languages = { en: "English" } as const;
export type Lang = keyof typeof languages;
export const defaultLang: Lang = "en";

export const ui = {
  en: {
    "nav.label": "Main",
    "nav.home": "Home",
    "nav.projects": "Projects",
    "nav.journal": "Journal",
    "nav.about": "About",
    "nav.cv": "CV",
    "nav.services": "Services",
    "a11y.skipToContent": "Skip to content",
    "footer.source": "Source",
    "home.seeAllProjects": "See all projects",
    "date.present": "Present",
    "project.solo": "Solo",
    "project.team": "Team",
    "project.inProgress": "In progress",
    "project.completed": "Completed",
    "project.role": "Role",
    "project.context": "Context",
    "project.context.solo": "Solo project",
    "project.context.team": "Team project",
    "project.context.company": "Company project",
    "project.context.school": "School project",
    "project.objective": "Objective",
    "project.gallery": "Visuals",
    "project.links": "Links",
    "project.confidential":
      "Some visuals are not shown for confidentiality reasons.",
    "project.previous": "Previous project",
    "project.next": "Next project",
    "project.backToAll": "All projects",
    "project.navigation": "More projects",
    "projects.title": "Projects",
    "projects.kicker": "Engineering work",
    "journal.kicker": "Weekly progress log",
    "experience.kicker": "Internships · Hackathons · Events",
    "projects.description":
      "All projects: robotics, embedded systems, electronics, control and software.",
    "filters.reset": "Reset filters",
    "projects.filters": "Filter projects",
    "projects.filter.category": "Category",
    "projects.filter.type": "Type",
    "projects.filter.status": "Status",
    "projects.count.one": "1 project",
    "projects.count.other": "{n} projects",
    "projects.empty": "No project matches these filters.",
    "projects.none": "No project published yet.",
    "home.featured": "Featured projects",
    "home.kicker.work": "Selected work",
    "home.kicker.experience": "Experience",
    "home.kicker.journal": "Journal",
    "stats.projects": "Projects",
    "stats.skills": "Skills used",
    "stats.experience": "Experiences",
    "stats.journal": "Journal entries",
    "home.downloadCv": "Download CV",
    "home.latestJournal": "Latest journal entries",
    "home.seeAllJournal": "See the full journal",
    "home.recentExperience": "Recent experience",
    "home.seeAllExperience": "See all experience",
    "contact.email": "Email",
    "contact.whatsapp": "WhatsApp",
    "contact.whatsappMessage":
      "Hello Diren, I found your portfolio and I have a project:",
    "services.title": "Work with me",
    "services.kicker": "Freelance",
    "services.description":
      "Freelance robotics and mechatronics engineer, available for projects.",
    "services.offer": "What I can do for you",
    "services.offer.kicker": "Services",
    "services.proof": "See what I have built",
    "services.contact.kicker": "Start a project",
    "services.contact.title": "Tell me about your project",
    "services.contact.text":
      "Describe in a few lines what you need, your deadline and, if you have one, your budget.",
    "services.contact.email": "Send an email",
    "services.contact.whatsapp": "Message on WhatsApp",
    "home.freelance.kicker": "Available for freelance work",
    "home.freelance.title": "Have a robotics or electronics project?",
    "home.freelance.cta": "See services",
    "contact.github": "GitHub",
    "contact.linkedin": "LinkedIn",
    "contact.youtube": "YouTube",
    "about.title": "About",
    "about.kicker": "Profile",
    "about.kicker.skills": "Toolbox",
    "about.kicker.education": "Education",
    "about.kicker.contact": "Get in touch",
    "about.description": "Background, fields of work, skills and contact.",
    "about.domains": "Fields",
    "about.skills": "Skills",
    "about.skillsEmpty": "Skills appear here once projects are published.",
    "about.education": "Education",
    "about.experience": "Experience",
    "about.contact": "Contact",
    "journal.title": "Journal",
    "journal.description":
      "Weekly progress log: what I'm building, what I learned, what didn't work.",
    "journal.none": "No entry published yet.",
    "journal.number": "Entry",
    "journal.project": "Project",
    "journal.backToAll": "All entries",
    "journal.progressLog": "Progress log",
    "experience.title": "Experience",
    "experience.description":
      "Internships, hackathons, competitions and events I took part in or organized.",
    "experience.filters": "Filter experience",
    "experience.filter.type": "Type",
    "experience.count.one": "1 entry",
    "experience.count.other": "{n} entries",
    "experience.empty": "No entry matches these filters.",
    "experience.none": "No entry published yet.",
    "experience.project": "Related project",
    "experience.related": "Related experience",
    "notFound.title": "Page not found",
    "notFound.text":
      "This page does not exist, or it has moved. The projects are a good place to start.",
    "notFound.home": "Back to home",
    "video.play": "Play video",
    "video.watchOnYouTube": "Watch on YouTube",
    "video.scanToWatch": "Scan to watch the video",
    "print.page": "Portfolio",
    "print.title": "Printable portfolio",
    "print.help":
      "Tick the projects to include, in the order you want them (no selection = all), then print or save as PDF (A4, margins: default, background graphics: on).",
    "print.button": "Print / Save as PDF",
    "print.contents": "Contents",
    "figure.enlarge": "Enlarge image",
    "figure.close": "Close",
    "insideView.show": "Show inside",
    "diagram.zoomIn": "Zoom in",
    "diagram.zoomOut": "Zoom out",
    "diagram.fit": "Fit to frame",
    "diagram.fullscreen": "Fullscreen",
    "diagram.hint": "Ctrl + scroll or pinch to zoom, drag to move",
  },
} as const satisfies Record<Lang, Record<string, string>>;

export type UIKey = keyof (typeof ui)[typeof defaultLang];

export function useTranslations(lang: Lang = defaultLang) {
  return function t(key: UIKey): string {
    return ui[lang][key] ?? ui[defaultLang][key];
  };
}

export const t = useTranslations(defaultLang);
