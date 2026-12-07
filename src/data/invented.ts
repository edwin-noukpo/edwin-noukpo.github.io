/**
 * Marker for INVENTED placeholder values (requested to preview the site
 * before the real information is written). Wrap any made-up value:
 *
 *   tagline: invented("tagline", "I design and build robots…"),
 *
 * The build lists every invented value; with STRICT_CONTENT=true (set in
 * the deployment workflow) the build fails, so invented content can never
 * be published. Remove the wrapper once the value is real.
 */
const registry: string[] = [];

export function invented<T>(label: string, value: T): T {
  registry.push(label);
  return value;
}

export const inventedFields: readonly string[] = registry;
