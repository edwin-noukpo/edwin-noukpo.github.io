// @ts-check
import { unified } from "@astrojs/markdown-remark";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import expressiveCode from "astro-expressive-code";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, envField, fontProviders } from "astro/config";
import rehypeKatex from "rehype-katex";
import remarkMath from "remark-math";
import { readdirSync, readFileSync } from "node:fs";
import { servicesReady } from "./src/data/services.ts";

// True when at least one journal entry is published (not a draft, not
// a `_` template). Otherwise the empty /journal/ page stays out of the
// sitemap (it is also `noindex`).
const hasPublishedJournal = readdirSync("src/content/journal").some(
  (file) =>
    /^[^_].*\.mdx?$/.test(file) &&
    !/^draft:\s*true\s*$/m.test(
      readFileSync(`src/content/journal/${file}`, "utf8"),
    ),
);

/*
 * Deployment target — the ONLY place to change when the site goes online.
 * TODO: replace with the real public URL (e.g. "https://diren.dev").
 * Keep BASE_PATH at "/" for a custom domain or a <user>.github.io site; use
 * "/<repo>" only for a GitHub Pages project site (then also prefix the URLs in
 * lighthouserc.json and the staging step in .github/workflows/ci.yml).
 * Internal links go through `url()` (src/utils/url.ts), so no other code
 * change is needed.
 */
const SITE_URL = "https://edwin-noukpo.github.io";
const BASE_PATH = "/";

export default defineConfig({
  site: SITE_URL,
  base: BASE_PATH,
  output: "static",
  // Markdown/MDX pipeline. Astro 7 defaults to Sätteri, which does not run
  // remark/rehype plugins; the official unified() processor does, so math
  // ($…$ and $$…$$) is rendered to HTML at build time by KaTeX (no client JS).
  // MDX inherits this processor.
  markdown: {
    processor: unified({
      remarkPlugins: [remarkMath],
      rehypePlugins: [rehypeKatex],
    }),
  },

  integrations: [
    // Code blocks (C++, Python, ROS 2…). Must come before mdx().
    expressiveCode({
      themes: ["github-light", "github-dark"],
      // Follow the site theme toggle (data-theme on <html>), not the OS.
      useDarkModeMediaQuery: false,
      themeCssSelector: (theme) => `[data-theme="${theme.type}"]`,
      styleOverrides: {
        borderRadius: "0.375rem",
        borderColor: "var(--c-border)",
        codeFontFamily: "var(--font-plex-mono), ui-monospace, monospace",
        uiFontFamily: "var(--font-plex-sans), ui-sans-serif, sans-serif",
      },
    }),
    mdx(),
    // /print is a tool page, not content: keep it out of the sitemap.
    sitemap({
      filter: (page) => {
        const path = new URL(page).pathname;
        if (/\/print\/?$/.test(path)) return false;
        // /services/ stays out until the offer is ready (src/data/services.ts).
        if (!servicesReady && /\/services\/?$/.test(path)) return false;
        return hasPublishedJournal || !/\/journal\/?$/.test(path);
      },
    }),
  ],
  trailingSlash: "ignore",

  env: {
    schema: {
      // true in the deployment workflow: the build fails if invented
      // placeholder content remains (src/data/invented.ts).
      STRICT_CONTENT: envField.boolean({
        context: "server",
        access: "public",
        default: false,
      }),
    },
  },

  // English only in v1. To add French: add "fr" to locales and an `fr`
  // dictionary in src/i18n/ui.ts.
  i18n: {
    locales: ["en"],
    defaultLocale: "en",
  },

  // Self-hosted at build time: no request to Google or any CDN at runtime.
  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: "IBM Plex Sans",
      cssVariable: "--font-plex-sans",
      weights: ["400", "600", "700"],
      styles: ["normal", "italic"],
      subsets: ["latin", "latin-ext"],
      fallbacks: ["ui-sans-serif", "system-ui", "sans-serif"],
    },
    {
      provider: fontProviders.fontsource(),
      name: "IBM Plex Mono",
      cssVariable: "--font-plex-mono",
      weights: ["400", "500"],
      styles: ["normal"],
      subsets: ["latin"],
      fallbacks: ["ui-monospace", "monospace"],
    },
  ],

  vite: {
    plugins: [tailwindcss()],
  },
});
