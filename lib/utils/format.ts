import { UTCDate } from "@date-fns/utc";
import { format, formatDistanceStrict } from "date-fns";
import { now } from "./clock";

/** All dates render in UTC so server and client output match during hydration. */
const utc = (value: string | Date) => new UTCDate(value);

export function formatDate(value: string | null): string {
  return value ? format(utc(value), "MMM d, yyyy") : "—";
}

export function formatDateTime(value: string | null): string {
  return value ? format(utc(value), "MMM d, yyyy · HH:mm 'UTC'") : "—";
}

export function formatRelative(value: string | null): string {
  return value ? formatDistanceStrict(utc(value), utc(now()), { addSuffix: true }) : "Never";
}

export function formatDuration(ms: number): string {
  if (ms < 60_000) return `${(ms / 1000).toFixed(1)}s`;
  const minutes = Math.floor(ms / 60_000);
  const seconds = Math.round((ms % 60_000) / 1000);
  return seconds ? `${minutes}m ${seconds}s` : `${minutes}m`;
}

const numberFormat = new Intl.NumberFormat("en-US");
export const formatNumber = (value: number | null) => (value === null ? "—" : numberFormat.format(value));

const currencyFormat = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
export const formatCurrency = (value: number | null) => (value === null ? "—" : currencyFormat.format(value));

export function formatPercent(part: number, total: number): string {
  return total ? `${Math.round((part / total) * 100)}%` : "0%";
}
