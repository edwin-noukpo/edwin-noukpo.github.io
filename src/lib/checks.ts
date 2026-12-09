/**
 * Build-time checks of personal information, run once per build.
 * - Missing values (empty or TODO): warning only.
 * - Invented placeholder values (invented()): warning, and the build FAILS
 *   when STRICT_CONTENT=true (deployment), so they are never published.
 */
import { STRICT_CONTENT } from "astro:env/server";
import { site } from "../config/site";
import { inventedFields } from "../data/invented";
import { profile } from "../data/profile";
import { services } from "../data/services";

let done = false;

const isTodo = (value: string) => value.trim() === "" || value.includes("TODO");

export function checkProfile(): void {
  if (done) return;
  done = true;

  const missing = [
    isTodo(site.name) && "nom (site.ts → name)",
    isTodo(site.shortName) && "nom court (site.ts → shortName)",
    isTodo(site.tagline) && "phrase d'accroche (site.ts → tagline)",
    isTodo(site.links.email) && "email (site.ts → links.email)",
    isTodo(site.links.whatsapp) && "WhatsApp (site.ts → links.whatsapp)",
    services.length === 0 && "services freelance (services.ts → services)",
    isTodo(site.links.linkedin) && "LinkedIn (site.ts → links.linkedin)",
    !profile.photo && "photo (profile.ts → photo)",
    profile.photo && isTodo(profile.photoAlt) && "texte alternatif de la photo",
    (profile.bio.length === 0 || profile.bio.some(isTodo)) &&
      "biographie (profile.ts → bio)",
    profile.education.length === 0 && "formation (profile.ts → education)",
    site.cvs.length === 0 && "CV (site.ts → cvs)",
    profile.education.some(
      (e) => isTodo(e.title) || isTodo(e.school) || isTodo(e.period),
    ) && "formation (profile.ts → education)",
  ].filter(Boolean);
  if (missing.length > 0) {
    console.warn(`[profil] À compléter : ${missing.join(", ")}.`);
  }

  if (inventedFields.length > 0) {
    const message = `[profil] Valeurs INVENTÉES à remplacer : ${inventedFields.join(", ")} (voir src/data/invented.ts).`;
    if (STRICT_CONTENT) {
      throw new Error(`${message} Publication refusée (STRICT_CONTENT=true).`);
    }
    console.warn(message);
  }
}
