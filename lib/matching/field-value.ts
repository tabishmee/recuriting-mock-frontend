import type { FieldValue, Profile } from "@/lib/types";
import { referenceYear } from "@/lib/utils/clock";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function isFieldValue(value: unknown): value is FieldValue {
  if (value === null) return true;
  if (Array.isArray(value)) return value.every((item) => typeof item === "string");
  return ["string", "number", "boolean"].includes(typeof value);
}

/** Derived fields are computed from the record rather than stored on it. */
const DERIVED_FIELDS: Record<string, (profile: Profile) => FieldValue> = {
  yearsInBusiness: (profile) =>
    profile.yearFounded === null ? null : referenceYear() - profile.yearFounded,
};

/**
 * Reads a field by its library key. Keys are profile property names, with
 * `clientCompliance.<Client>` reaching into the per-client compliance map.
 */
export function getFieldValue(profile: Profile, key: string): FieldValue {
  const derived = DERIVED_FIELDS[key];
  if (derived) return derived(profile);

  const [head, sub] = key.split(".");
  if (head === "clientCompliance" && sub) {
    const compliance: Record<string, string | undefined> = profile.clientCompliance;
    return compliance[sub] ?? null;
  }

  const record: Record<string, unknown> = profile;
  const raw = record[head];
  return isFieldValue(raw) ? raw : null;
}

export function isMissing(value: FieldValue): boolean {
  if (value === null) return true;
  if (typeof value === "string") return value.trim() === "";
  if (Array.isArray(value)) return value.length === 0;
  return false;
}

/** A profile can only be contacted with a syntactically valid, unflagged email. */
export function hasUsableEmail(profile: Profile): boolean {
  const email = profile.credentialingEmail;
  return Boolean(email && EMAIL_PATTERN.test(email) && !profile.dataIssues.includes("invalid_email"));
}

export function toTextList(value: FieldValue): string[] {
  if (value === null) return [];
  if (Array.isArray(value)) return value;
  return [String(value)];
}
