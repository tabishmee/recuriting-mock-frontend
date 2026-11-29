import { formatCurrency, formatNumber } from "@/lib/utils/format";

/** The API joins list items and related rows with "; " (items themselves may contain commas). */
export const LIST_SEPARATOR = "; ";

export const splitList = (value: string | null | undefined): string[] =>
  value ? value.split(LIST_SEPARATOR).map((item) => item.trim()).filter(Boolean) : [];

/** "Contractor - Single Trade - Roofing" → "Roofing". */
export const shortService = (value: string) => value.replace(/^Contractor - /, "").replace(/^Single Trade - /, "");

/** Years and codes read as plain digits; insurance limits as dollars; the rest with thousands separators. */
export function formatNumberValue(key: string, raw: string | null | undefined): string | null {
  if (raw === null || raw === undefined || raw.trim() === "") return null;
  const value = Number(raw);
  if (!Number.isFinite(value)) return raw;
  if (/year(?!s)|code/i.test(key)) return String(value);
  if (/Limit$/.test(key)) return formatCurrency(value);
  return formatNumber(value);
}
