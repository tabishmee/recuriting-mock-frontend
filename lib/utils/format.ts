import { formatDistanceStrict } from "date-fns";
import { realNow } from "./clock";

// Intl with a fixed UTC zone: server and browser render the same text, and formatting never reads the clock
// (which Next.js forbids while prerendering).
const dateFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
const timeFormat = new Intl.DateTimeFormat("en-US", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: "UTC" });

export function formatDate(value: string | null): string {
  return value ? dateFormat.format(new Date(value)) : "—";
}

export function formatDateTime(value: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  return `${dateFormat.format(date)} · ${timeFormat.format(date)} UTC`;
}

const shortDateFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

/** "Nov 27 · 20:05" (UTC), for dense tables. */
export function formatShortDateTime(value: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  return `${shortDateFormat.format(date)} · ${timeFormat.format(date)}`;
}

/** "2 hours ago", relative to now unless another moment is given. */
export function formatRelative(value: string | null, from: Date = realNow()): string {
  return value ? formatDistanceStrict(new Date(value), from, { addSuffix: true }) : "Never";
}

/** "Fri, Nov 6 · 02:00 EST" in the given IANA time zone. */
export function formatInZone(value: string, timeZone: string): string {
  const date = new Date(value);
  const day = new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric", timeZone }).format(date);
  const time = new Intl.DateTimeFormat("en-US", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZoneName: "short", timeZone }).format(date);
  return `${day} · ${time}`;
}

/** "14:05" → "2:05 PM". Empty for anything that isn't HH:MM. */
export function formatClock12(time: string): string {
  const match = /^(\d{2}):(\d{2})$/.exec(time);
  if (!match) return "";
  const hour = Number(match[1]);
  return `${hour % 12 || 12}:${match[2]} ${hour < 12 ? "AM" : "PM"}`;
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
