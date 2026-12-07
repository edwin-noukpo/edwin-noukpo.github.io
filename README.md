# Portfolio

Personal engineering portfolio (robotics, embedded systems, mechatronics).
Static site built with Astro, TypeScript (strict) and Tailwind CSS v4, developed locally for now (no remote yet).

The full specification (in French) is kept privately, outside this repository.

## Requirements

- Node.js 24 LTS (see `.nvmrc`; ≥ 22.22 also works)
- pnpm (version pinned in `package.json` → `packageManager`)

## Commands

| Command        | Action                                                                 |
| -------------- | ---------------------------------------------------------------------- |
| `pnpm install` | Install dependencies                                                   |
| `pnpm dev`     | Dev server at `http://localhost:4321/`                                 |
| `pnpm build`   | Production build into `dist/`                                          |
| `pnpm preview` | Serve the production build locally                                     |
| `pnpm check`   | Type check (`astro check`)                                             |
| `pnpm lint`    | ESLint (incl. accessibility rules)                                     |
| `pnpm format`  | Format all files with Prettier                                         |
| `pnpm verify`  | Everything CI runs before Lighthouse/links: check, lint, format, build |

## Structure

```
src/
  content/      Projects and journal entries (MDX) — this is where you write
    projects/   _template.mdx + one .mdx per project (images in a same-name folder)
    journal/    _template.mdx + one .mdx per entry
    experience/ _template.md + one .md per internship, hackathon, competition, event
  content.config.ts  Schemas and build-time validation rules (spec §7.3)
  data/         taxonomy.ts — the only allowed categories and skills
  lib/          content.ts — read content from pages (handles drafts)
  components/   Reusable .astro components (header, footer, theme toggle…)
  config/       site.ts — name, title, links (fill in the TODOs)
  i18n/         ui.ts — every interface string (ready for a French version)
  layouts/      BaseLayout.astro — <head>, fonts, theme, header/footer
  pages/        Routes
  styles/       global.css — Tailwind + design tokens (colours, fonts)
  utils/        url() helper — always use it for internal links
public/         Static files copied as-is (favicon, cv-en.pdf, cv-fr.pdf)
```

## Adding content

- **Project:** copy `src/content/projects/_template.mdx`, rename it (the file
  name becomes the URL), put its images in a folder with the same name, fill
  in the fields. The build refuses a published project without a role, with
  fewer than 2 complete visuals, an image without caption/alt, or an unknown
  skill (add new skills to `src/data/taxonomy.ts` first).
- **Journal entry:** copy `src/content/journal/_template.mdx`. Only `title`
  and `date` are required; empty sections are fine.
- **Experience** (internship, hackathon, competition, event): copy
  `src/content/experience/_template.md`. Required: title, type, role,
  organization, start date. Link a project with `project:` for the details.
- **Diagrams (draw.io):** put the `.drawio` file in the project folder and run
  `pnpm diagrams` (draw.io Desktop exports each page to SVG), or export as SVG
  yourself; then in MDX
  `import d from "./my-project/diagram.svg?raw";` and
  `<Diagram svg={d} alt="…" caption="…" />` — interactive, read-only.
- **Drafts:** `draft: true` entries appear in `pnpm dev` only. They are
  removed from production builds entirely, images included.
- Files starting with `_` are templates and are never published.
- **Invented placeholders:** files starting with an `INVENTED CONTENT` comment
  (all `draft: true`) and values wrapped in `invented()` in `site.ts` /
  `profile.ts` are made up to preview the site. The build lists them, and the
  deployment build (`STRICT_CONTENT=true`) refuses to publish them.

## Checking locally (what CI will run)

```bash
pnpm check          # type check (astro check)
pnpm lint           # ESLint + accessibility rules
pnpm format:check   # formatting
pnpm build          # production build (also validates content)
pnpm preview        # serve dist/ at http://localhost:4321/
pnpm verify         # check + lint + format:check + build in one go
```

**Lighthouse (optional):** run `pnpm preview`, open `http://localhost:4321/` in
Chrome (on Windows, WSL forwards localhost), DevTools → Lighthouse → Mobile.

**Links (optional):** with the [lychee](https://lychee.cli.rs) binary installed,
`lychee --offline --root-dir "$PWD/dist" 'dist/**/*.html'` checks internal links.

## Going online (later)

1. Set `SITE_URL` in `astro.config.mjs` (the only place the URL lives).
2. Create the GitHub repo, push, then **Settings → Pages → Source: GitHub Actions**.
   `.github/workflows/ci.yml` then runs check → lint → format → build →
   Lighthouse CI → lychee → deploy on every push to `main`.
3. Fill `links.github` / `links.source` in `src/config/site.ts`; for a custom domain, add `public/CNAME`.
