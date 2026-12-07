/**
 * robots.txt, generated so the sitemap URL follows SITE_URL / BASE_PATH
 * from astro.config.mjs (the URL is never written twice).
 */
import type { APIRoute } from "astro";

export const GET: APIRoute = ({ site }) => {
  const base = import.meta.env.BASE_URL.replace(/\/?$/, "/");
  const sitemap = site ? new URL(`${base}sitemap-index.xml`, site).href : "";
  const body = [
    "User-agent: *",
    "Allow: /",
    `Disallow: ${base}print/`,
    ...(sitemap ? ["", `Sitemap: ${sitemap}`] : []),
    "",
  ].join("\n");
  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
