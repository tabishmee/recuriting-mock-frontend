/** Avatar colour keys shared with the backend; each maps to a soft background and a strong text colour (≥ 4.5:1). */
export const AVATAR_COLORS = {
  teal: { label: "Teal", bg: "#d5f2ec", fg: "#11574d" },
  blue: { label: "Blue", bg: "#dce8fb", fg: "#1d4a94" },
  indigo: { label: "Indigo", bg: "#e2e4fb", fg: "#3a3a9c" },
  violet: { label: "Violet", bg: "#ebe4fb", fg: "#55309a" },
  purple: { label: "Purple", bg: "#f2e3f9", fg: "#6c2a8c" },
  pink: { label: "Pink", bg: "#fae3ef", fg: "#8f2457" },
  rose: { label: "Rose", bg: "#fbe3e6", fg: "#962437" },
  orange: { label: "Orange", bg: "#fce8d8", fg: "#8f3c12" },
  amber: { label: "Amber", bg: "#f9eccb", fg: "#7a4a08" },
  lime: { label: "Lime", bg: "#e6f2cf", fg: "#3c5a12" },
  emerald: { label: "Emerald", bg: "#d6f1e2", fg: "#11603f" },
  cyan: { label: "Cyan", bg: "#d4eff5", fg: "#13586b" },
} as const;

export type AvatarColorKey = keyof typeof AVATAR_COLORS;

export const AVATAR_COLOR_KEYS = Object.keys(AVATAR_COLORS) as [AvatarColorKey, ...AvatarColorKey[]];

const isKey = (value: string | null | undefined): value is AvatarColorKey => typeof value === "string" && Object.hasOwn(AVATAR_COLORS, value);

/** The saved colour, or a stable pick from the name when it's missing or unknown. */
export function resolveAvatarColor(color: string | null | undefined, name: string): AvatarColorKey {
  if (isKey(color)) return color;
  let hash = 0;
  for (const char of name.trim().toLowerCase()) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return AVATAR_COLOR_KEYS[hash % AVATAR_COLOR_KEYS.length];
}
