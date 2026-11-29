/** "a,b,c" from a cookie or URL as ids; null when the value is missing. */
export const splitColumnIds = (raw: string | null | undefined): string[] | null =>
  raw === null || raw === undefined ? null : raw.split(",").map((id) => id.trim()).filter(Boolean);

/** Maps old ids to current ones, drops unknown and repeated ids, and caps the list at `max`. */
export function pickColumnIds(ids: readonly string[], valid: ReadonlySet<string>, max: number, aliases: Record<string, string> = {}): string[] {
  const picked: string[] = [];
  for (const raw of ids) {
    const id = aliases[raw] ?? raw;
    if (valid.has(id) && !picked.includes(id)) picked.push(id);
  }
  return picked.slice(0, max);
}

/** The visible ids: an explicit choice (URL), else the remembered one, else the defaults. */
export function resolveColumnIds(
  sources: { url?: string | null; remembered?: string | null },
  options: { valid: ReadonlySet<string>; defaults: readonly string[]; max: number; aliases?: Record<string, string> },
): string[] {
  const pick = (ids: readonly string[]) => pickColumnIds(ids, options.valid, options.max, options.aliases);
  const fromUrl = pick(splitColumnIds(sources.url) ?? []);
  if (fromUrl.length) return fromUrl;
  const remembered = splitColumnIds(sources.remembered);
  return remembered ? pick(remembered) : pick(options.defaults);
}
