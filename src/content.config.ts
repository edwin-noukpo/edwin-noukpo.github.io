/**
 * Content collections and build-time validation rules (spec §7).
 *
 * - projects: STRICT. A project that breaks a rule cannot be built (§7.3).
 * - journal:  MINIMAL. Only title and date are required, so a weekly entry
 *   never fails the build because it is imperfect (§7.3, journal rule).
 * - experience: LIGHT. Internships, hackathons, competitions, events
 *   (§7.4). Adding one must take two minutes: no image or text required.
 *
 * Files whose name starts with "_" (templates) are ignored.
 * Validation messages are in French: they are read by the author, not
 * by site visitors.
 */
import { defineCollection, reference } from "astro:content";
import { glob, type Loader } from "astro/loaders";
import { z } from "astro/zod";
import { categoryIds, experienceTypes, skills } from "./data/taxonomy";

/** Markdown / MDX files, excluding templates and other "_" files. */
const contentFiles = "**/[^_]*.{md,mdx}";

/**
 * Glob loader that drops `draft: true` entries in production builds, after
 * validation. Removing them here (not only in page queries) also keeps their
 * images out of dist/, so nothing from a draft is ever deployed.
 * In `pnpm dev`, drafts stay visible for previewing.
 */
function publishable(base: string): Loader {
  const loader = glob({ pattern: contentFiles, base });
  return {
    ...loader,
    load: async (context) => {
      await loader.load(context);
      if (import.meta.env.DEV) return;
      for (const [id, entry] of context.store.entries()) {
        if (entry.data["draft"] === true) context.store.delete(id);
      }
    },
  };
}

/** YouTube video IDs are 11 characters: letters, digits, "-" and "_". */
const youtubeId = /^[\w-]{11}$/;

const projects = defineCollection({
  loader: publishable("./src/content/projects"),
  schema: ({ image }) =>
    z
      .object({
        title: z.string().min(1),
        summary: z
          .string()
          .min(1)
          .max(160, "`summary` : 160 caractères maximum (carte + SEO)."),
        objective: z
          .string()
          .min(1)
          .max(300, "`objective` : 300 caractères maximum."),
        role: z
          .string({
            error: "`role` est obligatoire : quel était ton rôle exact ?",
          })
          .trim()
          .min(1, "`role` est obligatoire : quel était ton rôle exact ?"),
        context: z.enum(["solo", "team", "company", "school"]),
        organization: z.string().min(1).optional(),
        startDate: z.coerce.date(),
        /** Absent = still in progress ("Present"). */
        endDate: z.coerce.date().optional(),
        status: z.enum(["completed", "in-progress"]),
        categories: z
          .array(z.enum(categoryIds))
          .min(1, "`categories` : au moins une catégorie."),
        skills: z
          .array(
            z.enum(skills, {
              error: (issue) =>
                `Compétence inconnue « ${String(issue.input)} » : ajoute-la d'abord dans src/data/taxonomy.ts (ou corrige l'orthographe).`,
            }),
          )
          .min(1, "`skills` : au moins une compétence.")
          .max(8, "`skills` : 8 compétences maximum."),
        featured: z.boolean().default(false),
        /** Position among featured projects (1 = first). */
        order: z.number().int().positive().optional(),
        cover: image(),
        coverAlt: z
          .string({ error: "`coverAlt` est obligatoire (texte alternatif)." })
          .trim()
          .min(1, "`coverAlt` est obligatoire (texte alternatif)."),
        video: z
          .string()
          .regex(
            youtubeId,
            "`video` : un identifiant YouTube de 11 caractères.",
          )
          .optional(),
        gallery: z
          .array(
            z.object({
              src: image(),
              caption: z
                .string({
                  error: "Chaque image de `gallery` doit avoir une `caption`.",
                })
                .trim()
                .min(1, "Chaque image de `gallery` doit avoir une `caption`."),
              alt: z
                .string({
                  error: "Chaque image de `gallery` doit avoir un `alt`.",
                })
                .trim()
                .min(1, "Chaque image de `gallery` doit avoir un `alt`."),
            }),
          )
          .default([]),
        confidential: z.boolean().default(false),
        links: z
          .array(z.object({ label: z.string().min(1), url: z.url() }))
          .optional(),
        /** true = never published (excluded from production builds). */
        draft: z.boolean().default(false),
      })
      .superRefine(
        (data, ctx) => {
          // Runs even when other fields are invalid (`when` below), so every
          // problem is reported in one build. Fields may be missing here.
          // Only gallery images with a caption and an alt count as visuals.
          const gallery = Array.isArray(data.gallery) ? data.gallery : [];
          const complete = gallery.filter(
            (g) => g?.src && g.caption?.trim() && g.alt?.trim(),
          );
          const visuals = (data.cover ? 1 : 0) + complete.length;
          if (
            data.draft !== true &&
            data.confidential !== true &&
            visuals < 2
          ) {
            ctx.addIssue({
              code: "custom",
              path: ["gallery"],
              message: `Un projet publié doit avoir au moins 2 visuels complets (cover + images de gallery avec caption et alt) ; il en a ${visuals}. Ajoute une image, ou passe \`confidential: true\`.`,
            });
          }
          if (
            data.startDate instanceof Date &&
            data.endDate instanceof Date &&
            data.endDate < data.startDate
          ) {
            ctx.addIssue({
              code: "custom",
              path: ["endDate"],
              message: "`endDate` est antérieure à `startDate`.",
            });
          }
        },
        { when: () => true },
      ),
});

const journal = defineCollection({
  loader: publishable("./src/content/journal"),
  schema: z.object({
    title: z.string({ error: "`title` est obligatoire." }).trim().min(1),
    date: z.coerce.date({ error: "`date` est obligatoire (AAAA-MM-JJ)." }),
    /** Optional link to a project (file name without extension). */
    project: reference("projects").optional(),
    draft: z.boolean().default(false),
  }),
});

const experience = defineCollection({
  loader: publishable("./src/content/experience"),
  schema: ({ image }) =>
    z
      .object({
        title: z.string({ error: "`title` est obligatoire." }).trim().min(1),
        type: z.enum(experienceTypes, {
          error: `\`type\` : une valeur parmi ${experienceTypes.join(", ")}.`,
        }),
        /** e.g. "Participant", "Organizer", "Embedded developer intern". */
        role: z
          .string({ error: "`role` est obligatoire : quel était ton rôle ?" })
          .trim()
          .min(1, "`role` est obligatoire : quel était ton rôle ?"),
        organization: z
          .string({ error: "`organization` est obligatoire." })
          .trim()
          .min(1, "`organization` est obligatoire."),
        startDate: z.coerce.date({
          error: "`startDate` est obligatoire (AAAA-MM-JJ).",
        }),
        /**
         * Optional. Internship without endDate = ongoing ("Present");
         * other types without endDate = a single day.
         */
        endDate: z.coerce.date().optional(),
        location: z.string().trim().min(1).optional(),
        /** e.g. "2nd place", "Finalist". */
        result: z.string().trim().min(1).optional(),
        summary: z
          .string()
          .trim()
          .min(1)
          .max(300, "`summary` : 300 caractères maximum.")
          .optional(),
        /** Related project page (file name without extension). */
        project: reference("projects").optional(),
        image: image().optional(),
        imageAlt: z.string().trim().min(1).optional(),
        links: z
          .array(z.object({ label: z.string().min(1), url: z.url() }))
          .optional(),
        /** true = details are confidential (same rule as projects). */
        confidential: z.boolean().default(false),
        draft: z.boolean().default(false),
      })
      .superRefine(
        (data, ctx) => {
          if (data.image && !data.imageAlt) {
            ctx.addIssue({
              code: "custom",
              path: ["imageAlt"],
              message:
                "`imageAlt` est obligatoire quand `image` est renseignée.",
            });
          }
          if (
            data.startDate instanceof Date &&
            data.endDate instanceof Date &&
            data.endDate < data.startDate
          ) {
            ctx.addIssue({
              code: "custom",
              path: ["endDate"],
              message: "`endDate` est antérieure à `startDate`.",
            });
          }
        },
        { when: () => true },
      ),
});

export const collections = { projects, journal, experience };
