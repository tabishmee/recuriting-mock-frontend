import { describe, expect, it } from "vitest";
import { parseDay, resolveDateRange } from "./date-range";

// A Friday.
const NOW = new Date("2026-11-13T09:38:00Z");

describe("resolveDateRange", () => {
  it("covers the whole UTC day for today and yesterday", () => {
    expect(resolveDateRange({ preset: "today" }, NOW)).toEqual({ from: "2026-11-13T00:00:00.000Z", to: "2026-11-14T00:00:00.000Z" });
    expect(resolveDateRange({ preset: "yesterday" }, NOW)).toEqual({ from: "2026-11-12T00:00:00.000Z", to: "2026-11-13T00:00:00.000Z" });
  });

  it("starts the week on Monday and the month on the 1st", () => {
    expect(resolveDateRange({ preset: "week" }, NOW)).toEqual({ from: "2026-11-09T00:00:00.000Z", to: "2026-11-14T00:00:00.000Z" });
    expect(resolveDateRange({ preset: "week" }, new Date("2026-11-15T23:00:00Z")).from).toBe("2026-11-09T00:00:00.000Z");
    expect(resolveDateRange({ preset: "month" }, NOW)).toEqual({ from: "2026-11-01T00:00:00.000Z", to: "2026-11-14T00:00:00.000Z" });
  });

  it("includes both ends of a custom range, open or backwards", () => {
    expect(resolveDateRange({ from: "2026-11-05", to: "2026-11-06" }, NOW)).toEqual({ from: "2026-11-05T00:00:00.000Z", to: "2026-11-07T00:00:00.000Z" });
    expect(resolveDateRange({ from: "2026-11-06", to: "2026-11-05" }, NOW)).toEqual({ from: "2026-11-05T00:00:00.000Z", to: "2026-11-07T00:00:00.000Z" });
    expect(resolveDateRange({ from: "2026-11-05" }, NOW)).toEqual({ from: "2026-11-05T00:00:00.000Z" });
    expect(resolveDateRange({ to: "2026-11-05" }, NOW)).toEqual({ to: "2026-11-06T00:00:00.000Z" });
  });

  it("ignores days that aren't real dates", () => {
    expect(resolveDateRange({ from: "2026-02-31", to: "nope" }, NOW)).toEqual({});
    expect(resolveDateRange({}, NOW)).toEqual({});
    expect(parseDay("2026-02-31")).toBeNull();
  });
});
