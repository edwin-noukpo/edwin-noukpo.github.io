import { t } from "../i18n/ui";

const monthYear = new Intl.DateTimeFormat("en", {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

const fullDate = new Intl.DateTimeFormat("en", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

/** "Jan 2026 – Mar 2026", "Jan 2026 – Present", or "Mar 2026" if same month. */
export function formatRange(start: Date, end?: Date): string {
  const from = monthYear.format(start);
  if (!end) return `${from} – ${t("date.present")}`;
  const to = monthYear.format(end);
  return from === to ? from : `${from} – ${to}`;
}

/** "20 Oct 2026". */
export function formatDate(date: Date): string {
  return fullDate.format(date);
}

/** Machine-readable date for <time datetime>. */
export function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/**
 * Dates of an experience entry: an internship without end date is ongoing
 * ("Mar 2026 – Present"); other types without end date are a single day.
 */
export function formatExperienceDates(
  type: string,
  start: Date,
  end?: Date,
): string {
  if (type === "internship") return formatRange(start, end);
  if (!end || isoDate(end) === isoDate(start)) return formatDate(start);
  return `${formatDate(start)} – ${formatDate(end)}`;
}
