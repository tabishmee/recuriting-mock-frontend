import type { BadgeTone } from "@/components/ui/badge";

/** Pure helpers for the profile detail page. */

const DAY_MS = 86_400_000;

export type ExpiryState = "expired" | "soon" | "active" | "none";
export type Expiry = { state: ExpiryState; days: number | null };

/** "YYYY-MM-DD" for a moment, in UTC (matches the synced dates). */
export const isoDay = (date: Date) => date.toISOString().slice(0, 10);

/** Days from `today` until a YYYY-MM-DD date; negative once it has passed. */
export function daysUntil(date: string, today: string): number {
  return Math.round((Date.parse(date.slice(0, 10)) - Date.parse(today)) / DAY_MS);
}

/** Expired, expiring within `soonDays`, or active. */
export function expiryOf(date: string | null, today: string, soonDays = 30): Expiry {
  if (!date || Number.isNaN(Date.parse(date))) return { state: "none", days: null };
  const days = daysUntil(date, today);
  return { state: days < 0 ? "expired" : days <= soonDays ? "soon" : "active", days };
}

export function expiryHint({ state, days }: Expiry): string | null {
  if (state === "expired") return "Expired";
  if (state !== "soon" || days === null) return null;
  if (days === 0) return "Expires today";
  return `Expires in ${days} ${days === 1 ? "day" : "days"}`;
}

/** Badge tone for the free-text statuses Zoho uses across tables. */
export function statusTone(status: string | null): BadgeTone {
  if (!status) return "neutral";
  const value = status.toLowerCase();
  if (/non[ -]?compliant|expired|terminated|issue|fail|denied|do not/.test(value)) return "danger";
  if (/deactivated|inactive|no longer|not on file|not applicable/.test(value)) return "ncq";
  if (/pending|review|progress|incomplete|ordered|waiting|action/.test(value)) return "possible";
  if (/compliant|active|meets standards|approved|^on file$/.test(value)) return "strong";
  return "neutral";
}

/** "262346163" → "26-2346163"; anything that isn't 9 digits stays as is. */
export function formatTin(tin: string | null): string | null {
  if (!tin) return null;
  const digits = tin.replace(/\D/g, "");
  return digits.length === 9 ? `${digits.slice(0, 2)}-${digits.slice(2)}` : tin;
}

export type StateCounties = { state: string; counties: string[] };

/** ["LA-Acadia", "LA-Allen", "TX-Harris"] → one group per state, in first-seen order. */
export function groupCounties(values: string[]): StateCounties[] {
  const groups = new Map<string, string[]>();
  for (const value of values) {
    const match = /^([A-Z]{2})-(.+)$/.exec(value.trim());
    const state = match ? match[1]! : "Other";
    const county = (match ? match[2]! : value).trim();
    if (!county) continue;
    groups.set(state, [...(groups.get(state) ?? []), county]);
  }
  return [...groups].map(([state, counties]) => ({ state, counties }));
}

/** "Contractor - Restoration - Fire" → { group: "Contractor", name: "Restoration - Fire" }. */
export function splitService(value: string): { group: string; name: string } {
  const at = value.indexOf(" - ");
  return at < 0 ? { group: "Other", name: value } : { group: value.slice(0, at), name: value.slice(at + 3) };
}

export const INSURANCE_POLICIES = [
  { prefix: "gl", label: "General liability", short: "GL" },
  { prefix: "al", label: "Auto liability", short: "AL" },
  { prefix: "ul", label: "Umbrella", short: "UL" },
  { prefix: "wcEl", label: "Workers comp / EL", short: "WC/EL" },
  { prefix: "wcStopGap", label: "WC stop gap", short: "Stop gap" },
  { prefix: "cpl", label: "Contractors pollution", short: "CPL" },
  { prefix: "pl", label: "Professional liability", short: "PL" },
  { prefix: "bailees", label: "Bailees", short: "Bailees" },
  { prefix: "cyber", label: "Cyber", short: "Cyber" },
  { prefix: "crime", label: "Crime", short: "Crime" },
  { prefix: "uas", label: "UAS (drone)", short: "UAS" },
] as const;

export type InsurancePolicy = {
  prefix: string;
  label: string;
  short: string;
  limits: string | null;
  limit: number | null;
  expiresOn: string | null;
  expiry: Expiry;
};

type FieldValues = Record<string, string | number | boolean | string[] | null>;

const asText = (value: FieldValues[string] | undefined) => (typeof value === "string" && value ? value : null);

/** The policies on file (limits or an expiry date), from the `{p}ExpiresOn/Limits/Limit` triples. */
export function insurancePolicies(values: FieldValues, today: string): InsurancePolicy[] {
  return INSURANCE_POLICIES.flatMap((policy) => {
    const expiresOn = asText(values[`${policy.prefix}ExpiresOn`]);
    const limits = asText(values[`${policy.prefix}Limits`]);
    const raw = values[`${policy.prefix}Limit`];
    const limit = typeof raw === "number" ? raw : null;
    if (!expiresOn && !limits && limit === null) return [];
    return [{ ...policy, limits, limit, expiresOn, expiry: expiryOf(expiresOn, today) }];
  });
}

/** Every key that belongs to an insurance triple (shown in the Insurance tab, not the overview). */
export const INSURANCE_KEYS = new Set(INSURANCE_POLICIES.flatMap(({ prefix }) => [`${prefix}ExpiresOn`, `${prefix}Limits`, `${prefix}Limit`]));

export function isEmptyValue(value: unknown): boolean {
  return value === null || value === undefined || value === "" || (Array.isArray(value) && value.length === 0);
}

/** Owners first, then everyone else in the order Zoho had them. */
export function ownersFirst<T extends { role: string | null }>(people: T[]): T[] {
  const rank = (role: string | null) => (role === "Owner" ? 0 : role ? 1 : 2);
  return people.map((person, index) => ({ person, index })).sort((a, b) => rank(a.person.role) - rank(b.person.role) || a.index - b.index).map(({ person }) => person);
}
