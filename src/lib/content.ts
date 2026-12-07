/**
 * Single entry point for reading content. Pages must use these helpers
 * instead of calling getCollection() directly, so drafts are handled the
 * same way everywhere:
 * - production build (`pnpm build`): drafts are NEVER included;
 * - dev server (`pnpm dev`): drafts are shown, to preview them.
 */
import { getCollection, type CollectionEntry } from "astro:content";

export type Project = CollectionEntry<"projects">;
export type JournalEntry = CollectionEntry<"journal">;
export type Experience = CollectionEntry<"experience">;

const includeDrafts = import.meta.env.DEV;
const MAX_FEATURED = 5;

let warned = false;

/** Non-blocking checks from spec §7.3, printed once per build. */
function warnOnce(projects: Project[]): void {
  if (warned) return;
  warned = true;
  const featured = projects.filter((p) => p.data.featured);
  if (featured.length > MAX_FEATURED) {
    console.warn(
      `[content] ${featured.length} projets sont marqués \`featured\` (maximum conseillé : ${MAX_FEATURED}).`,
    );
  }
  for (const p of projects) {
    if (!p.data.video && !p.data.links?.length) {
      console.warn(
        `[content] « ${p.id} » n'a ni vidéo ni lien : ajoute au moins un lien (dépôt, rapport, vidéo).`,
      );
    }
  }
}

/**
 * All publishable projects. Default order (spec §5.2): featured first (by
 * `order`), then most recent first (ongoing projects first, then by end date).
 */
export async function getProjects(): Promise<Project[]> {
  const projects = await getCollection(
    "projects",
    ({ data }) => includeDrafts || !data.draft,
  );
  warnOnce(projects.filter((p) => !p.data.draft));
  return projects.sort(compareProjects);
}

/** Featured projects for the home page, ordered by `order` (spec §5.1). */
export async function getFeaturedProjects(): Promise<Project[]> {
  return (await getProjects()).filter((p) => p.data.featured);
}

/** Journal entries, most recent first (spec §5.4). */
export async function getJournalEntries(): Promise<JournalEntry[]> {
  const entries = await getCollection(
    "journal",
    ({ data }) => includeDrafts || !data.draft,
  );
  return entries.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

/**
 * Journal entries with their number ("#12", spec §8): position in
 * chronological order among published entries, the oldest being #1.
 */
export async function getNumberedJournal(): Promise<
  { entry: JournalEntry; number: number }[]
> {
  const entries = await getJournalEntries();
  return entries.map((entry, i) => ({ entry, number: entries.length - i }));
}

/** IDs of the projects that are actually published in this build. */
export async function getPublishedProjectIds(): Promise<Set<string>> {
  return new Set((await getProjects()).map((p) => p.id));
}

/** Experience entries linked to a given project. */
export async function getExperienceForProject(
  projectId: string,
): Promise<Experience[]> {
  return (await getExperience()).filter(
    (e) => e.data.project?.id === projectId,
  );
}

/** Experience entries, most recent first (by end date, or start date). */
export async function getExperience(): Promise<Experience[]> {
  const entries = await getCollection(
    "experience",
    ({ data }) => includeDrafts || !data.draft,
  );
  const last = (e: Experience) =>
    (e.data.endDate ?? e.data.startDate).getTime();
  return entries.sort((a, b) => last(b) - last(a));
}

/** Journal entries linked to a given project ("Progress log", spec §5.4). */
export async function getJournalForProject(
  projectId: string,
): Promise<JournalEntry[]> {
  return (await getJournalEntries()).filter(
    (e) => e.data.project?.id === projectId,
  );
}

/** Ongoing projects (no end date) count as the most recent. */
function recency(p: Project): number {
  return p.data.endDate?.getTime() ?? Number.POSITIVE_INFINITY;
}

/** Ascending comparison that stays valid with Infinity values. */
function ascending(a: number, b: number): number {
  return a === b ? 0 : a < b ? -1 : 1;
}

function compareProjects(a: Project, b: Project): number {
  if (a.data.featured !== b.data.featured) return a.data.featured ? -1 : 1;
  if (a.data.featured && b.data.featured) {
    const byOrder = ascending(
      a.data.order ?? Number.POSITIVE_INFINITY,
      b.data.order ?? Number.POSITIVE_INFINITY,
    );
    if (byOrder !== 0) return byOrder;
  }
  return ascending(recency(b), recency(a));
}
