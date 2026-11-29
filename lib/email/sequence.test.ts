import { describe, expect, it } from "vitest";
import { cumulativeDays, describeSequence, percentOf } from "./sequence";

describe("cumulativeDays", () => {
  it("adds each wait to the day of the previous email", () => {
    expect(cumulativeDays([{ delayDays: 0 }, { delayDays: 3 }, { delayDays: 7 }])).toEqual([0, 3, 10]);
  });

  it("starts later when the first step waits", () => {
    expect(cumulativeDays([{ delayDays: 2 }, { delayDays: 2 }])).toEqual([2, 4]);
  });

  it("treats blank or negative waits as zero", () => {
    expect(cumulativeDays([{ delayDays: 0 }, { delayDays: Number.NaN }, { delayDays: -4 }, { delayDays: 1 }])).toEqual([0, 0, 0, 1]);
  });

  it("is empty for no steps", () => {
    expect(cumulativeDays([])).toEqual([]);
  });
});

describe("describeSequence", () => {
  it("joins steps with their cumulative day", () => {
    const steps = [
      { label: "Invite", delayDays: 0 },
      { label: "Follow-up 1", delayDays: 3 },
      { label: "Follow-up 2", delayDays: 7 },
    ];
    expect(describeSequence(steps)).toBe("Day 0 Invite → Day 3 Follow-up 1 → Day 10 Follow-up 2");
  });
});

describe("percentOf", () => {
  it("rounds to a whole percent", () => {
    expect(percentOf(1, 3)).toBe(33);
    expect(percentOf(2, 3)).toBe(67);
  });

  it("is 0 without a total", () => {
    expect(percentOf(5, 0)).toBe(0);
  });
});
