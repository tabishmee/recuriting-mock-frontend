import { describe, expect, it } from "vitest";
import { applyMove, findMove } from "./array";

describe("findMove", () => {
  it("detects an item moved down", () => {
    expect(findMove(["a", "b", "c", "d"], ["a", "c", "d", "b"])).toEqual({ from: 1, to: 3 });
  });
  it("detects an item moved up", () => {
    const before = ["a", "b", "c", "d"];
    const after = ["d", "a", "b", "c"];
    const move = findMove(before, after);
    expect(move && applyMove(before, move.from, move.to)).toEqual(after);
  });
  it("returns null when the order is unchanged", () => {
    expect(findMove(["a", "b"], ["a", "b"])).toBeNull();
  });
});
