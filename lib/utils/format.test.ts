import { describe, expect, it } from "vitest";
import { formatDate, formatDateTime, formatRelative, formatShortDateTime } from "./format";

describe("date formatting", () => {
  it("formats dates in UTC", () => {
    expect(formatDate("2026-11-04T14:00:15.000Z")).toBe("Nov 4, 2026");
    expect(formatDate("2026-11-04T23:30:00.000Z")).toBe("Nov 4, 2026");
    expect(formatDate("2027-02-18")).toBe("Feb 18, 2027");
    expect(formatDate("2026-09-01")).toBe("Sep 1, 2026");
    expect(formatDate(null)).toBe("—");
  });

  it("formats date-times in 24-hour UTC", () => {
    expect(formatDateTime("2026-11-04T14:00:15.000Z")).toBe("Nov 4, 2026 · 14:00 UTC");
    expect(formatDateTime("2026-11-04T00:05:00.000Z")).toBe("Nov 4, 2026 · 00:05 UTC");
    expect(formatDateTime(null)).toBe("—");
  });

  it("formats short date-times for dense tables, including Postgres offsets", () => {
    expect(formatShortDateTime("2026-11-27T20:05:58.236+00:00")).toBe("Nov 27 · 20:05");
    expect(formatShortDateTime(null)).toBe("—");
  });

  it("formats relative times against a given instant", () => {
    const from = new Date("2026-11-05T12:00:00.000Z");
    expect(formatRelative("2026-11-05T09:00:00.000Z", from)).toBe("3 hours ago");
    expect(formatRelative("2026-11-12T12:00:00.000Z", from)).toBe("in 7 days");
    expect(formatRelative(null, from)).toBe("Never");
  });
});
