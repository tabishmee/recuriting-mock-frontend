/**
 * Given an order before and after a drag, returns the single move that turns
 * one into the other, or null when nothing moved.
 */
export function findMove<T>(before: readonly T[], after: readonly T[]): { from: number; to: number } | null {
  const first = before.findIndex((item, index) => item !== after[index]);
  if (first === -1) return null;
  const movedDown = { from: first, to: after.indexOf(before[first]) };
  return applyMove(before, movedDown.from, movedDown.to).every((item, index) => item === after[index])
    ? movedDown
    : { from: before.indexOf(after[first]), to: first };
}

export function applyMove<T>(items: readonly T[], from: number, to: number): T[] {
  const next = [...items];
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  return next;
}
