/**
 * A short random id for new rows (questions, steps, criteria). crypto.randomUUID only exists on secure pages
 * (https or localhost); opened over a plain-http network address it's missing, so fall back to Math.random.
 */
export function shortId(prefix: string): string {
  const random =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10).padEnd(8, "0");
  return `${prefix}-${random}`;
}
