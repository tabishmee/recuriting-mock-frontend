/**
 * Fills for chart marks. Checked together for colorblind separation and 3:1 contrast on white,
 * so Strong and Possible stay distinguishable side by side. Text never uses these.
 */
export const CHART_COLORS = {
  strong: "#17805d",
  possible: "#b97f10",
  accent: "#1f6f5c",
  /** A third hue next to Strong and Possible, e.g. "updated" in a sync breakdown. */
  info: "#2f6fb5",
} as const;
