/** Turns a `{ key: label }` map into a non-empty key tuple usable by `z.enum`. */
export function keysOf<T extends Record<string, string>>(record: T) {
  return Object.keys(record) as [keyof T & string, ...(keyof T & string)[]];
}

/** Turns a readonly list or label map into `{ value, label }` options for selects. */
export function toOptions(source: readonly string[] | Record<string, string>) {
  if (Array.isArray(source)) return source.map((value: string) => ({ value, label: value }));
  return Object.entries(source).map(([value, label]) => ({ value, label }));
}
