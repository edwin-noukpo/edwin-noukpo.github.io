/**
 * Prefixes an internal path with the configured base ("/" by default,
 * "/<repo>/" for a GitHub Pages project site). Always use it for internal links and
 * files in public/, so moving to a custom domain needs no code change.
 */
export function url(path = ""): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");
  const clean = path.replace(/^\//, "");
  return clean ? `${base}/${clean}` : `${base}/`;
}

/** True when `href` points to the current page or one of its children. */
export function isActive(currentPath: string, href: string): boolean {
  const strip = (p: string) => p.replace(/\/$/, "");
  const current = strip(currentPath);
  const target = strip(href);
  return current === target || current.startsWith(`${target}/`);
}
