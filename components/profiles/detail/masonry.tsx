"use client";

import { Children, useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";

const WIDE = "(min-width: 1280px)";
const subscribe = (onChange: () => void) => {
  const query = window.matchMedia(WIDE);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};
const useWide = () => useSyncExternalStore(subscribe, () => window.matchMedia(WIDE).matches, () => true);

/**
 * The most even split of items into two columns (each keeps the items' order). A profile has about ten cards,
 * so every split is tried (a thousand or so, well under a millisecond); the first card always starts on the left.
 */
function split(heights: number[], gap: number): number[][] {
  const sizes = heights.map((height) => (height > 0 ? height + gap : 0));
  const n = sizes.length;
  if (n > 16) return greedy(sizes);
  let best = 0;
  let bestDiff = Infinity;
  for (let mask = 0; mask < 1 << (n - 1); mask += 1) {
    let left = sizes[0] ?? 0;
    let right = 0;
    for (let i = 1; i < n; i += 1) {
      if (mask & (1 << (i - 1))) right += sizes[i]!;
      else left += sizes[i]!;
    }
    const diff = Math.abs(left - right);
    if (diff < bestDiff) {
      bestDiff = diff;
      best = mask;
    }
  }
  const columns: number[][] = [[0], []];
  for (let i = 1; i < n; i += 1) columns[best & (1 << (i - 1)) ? 1 : 0]!.push(i);
  return n ? columns : [[], []];
}

/** Fallback for many items: each goes to the shorter column so far. */
function greedy(sizes: number[]): number[][] {
  const columns: number[][] = [[], []];
  const totals = [0, 0];
  sizes.forEach((size, index) => {
    const target = totals[0]! <= totals[1]! ? 0 : 1;
    columns[target]!.push(index);
    totals[target]! += size;
  });
  return columns;
}

const same = (a: number[][], b: number[][]) => a.length === b.length && a.every((column, i) => column.join() === b[i]!.join());

/**
 * Two balanced columns from wide screens up (one below): items are measured and placed in the shorter column,
 * again whenever one changes size (e.g. "Show empty fields"), so neither column ends with a large empty gap.
 * `estimates` give a close first layout before anything is measured.
 */
export function Masonry({ children, estimates, gap = 16 }: { children: ReactNode; estimates: number[]; gap?: number }) {
  const items = Children.toArray(children);
  const count = items.length;
  const wide = useWide();
  const nodes = useRef<(HTMLDivElement | null)[]>([]);
  const [columns, setColumns] = useState(() => split(estimates, gap));

  useLayoutEffect(() => {
    if (!wide) return;
    const relayout = () => {
      const heights = Array.from({ length: count }, (_, index) => (nodes.current[index]?.firstElementChild as HTMLElement | null)?.offsetHeight ?? 0);
      const next = split(heights, gap);
      setColumns((current) => (same(current, next) ? current : next));
    };
    relayout();
    const observer = new ResizeObserver(relayout);
    for (const node of nodes.current) if (node?.firstElementChild) observer.observe(node.firstElementChild);
    return () => observer.disconnect();
  }, [wide, count, gap, columns]);

  // `contents`: the wrapper adds no box, so a hidden card leaves no gap; its child is what gets measured.
  const item = (index: number) => (
    <div
      key={index}
      className="contents"
      ref={(node) => {
        nodes.current[index] = node;
      }}
    >
      {items[index]}
    </div>
  );

  if (!wide) return <div className="flex flex-col gap-4">{items.map((_, index) => item(index))}</div>;
  return (
    <div className="grid grid-cols-2 items-start gap-4">
      {columns.map((column, at) => (
        <div key={at} className="flex min-w-0 flex-col gap-4">
          {column.map(item)}
        </div>
      ))}
    </div>
  );
}
