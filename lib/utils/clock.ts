/**
 * The app clock. The mock world is pinned to a fixed instant so relative times
 * ("2 hours ago") are deterministic and identical on server and client. When the
 * real backend lands, return `new Date()` here instead.
 */
const REFERENCE_NOW = "2026-10-28T09:30:00.000Z";

export function now(): Date {
  return new Date(REFERENCE_NOW);
}

export function referenceYear(): number {
  return now().getUTCFullYear();
}

/** The real wall clock, for synced (non-demo) data. Server components only, after `connection()`. */
export function realNow(): Date {
  return new Date();
}
