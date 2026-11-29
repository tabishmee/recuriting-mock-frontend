import { describe, expect, it } from "vitest";
import { AVATAR_COLOR_KEYS, AVATAR_COLORS, resolveAvatarColor } from "./avatar-colors";

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

describe("avatar colours", () => {
  it("has the 12 keys the backend hands out", () => {
    expect(AVATAR_COLOR_KEYS).toEqual(["teal", "blue", "indigo", "violet", "purple", "pink", "rose", "orange", "amber", "lime", "emerald", "cyan"]);
  });

  it.each(AVATAR_COLOR_KEYS)("%s text is readable on its background (≥ 4.5:1)", (key) => {
    expect(contrast(AVATAR_COLORS[key].bg, AVATAR_COLORS[key].fg)).toBeGreaterThanOrEqual(4.5);
  });

  it("keeps a known colour and hashes the name for a missing or unknown one", () => {
    expect(resolveAvatarColor("rose", "Ava Thompson")).toBe("rose");
    const fallback = resolveAvatarColor(null, "Ava Thompson");
    expect(AVATAR_COLOR_KEYS).toContain(fallback);
    expect(resolveAvatarColor("not-a-colour", "Ava Thompson")).toBe(fallback);
    expect(resolveAvatarColor(undefined, " ava thompson ")).toBe(fallback);
    expect(resolveAvatarColor("toString", "Ava Thompson")).toBe(fallback);
  });
});
