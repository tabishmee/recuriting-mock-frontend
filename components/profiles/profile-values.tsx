import type { ReactNode } from "react";
import { ChipList } from "@/components/display/chip-list";
import { formatTin, isEmptyValue } from "@/lib/profiles/detail";
import type { ProfileDetail } from "@/lib/types";
import { formatDate } from "@/lib/utils/format";
import { EmailLink, FileName, FlagDot, PhoneLink, YesNo, type Flag } from "./detail/cells";

export type FieldValue = ProfileDetail["values"][string];
export type FieldDef = { key: string; label: string; type: string };
/** One label/value line in an overview card; empty rows show a dash and hide unless "Show empty fields" is on. */
export type FieldRow = { key: string; label: string; value: ReactNode; empty: boolean };

/** For rows and cards that disappear while "Show empty fields" is off (see FieldVisibility). */
export const HIDE_WHEN_EMPTY = "group-data-[empty=hide]/fields:hidden";

const linkClass = "text-accent underline-offset-2 hover:underline";

/** Ids and system addresses read better in mono. */
const MONO_KEYS = new Set(["xactimateAddress", "symbilityId", "micaId"]);

export function websiteLink(website: string | null): ReactNode {
  if (!website) return null;
  const href = /^https?:\/\//i.test(website) ? website : `https://${website}`;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={`${linkClass} break-all`}>
      {website.replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, "")}
    </a>
  );
}

/** Renders a profile field by its type, with a few field-specific formats (links, TIN, ids). */
export function renderValue(field: FieldDef, raw: FieldValue): ReactNode {
  const value = cleanValue(raw);
  if (value === null || isEmptyValue(value)) return null;
  if (typeof value === "boolean") return <YesNo value={value} />;
  if (Array.isArray(value)) {
    if (/emails$/i.test(field.key)) {
      return (
        <span className="flex flex-col gap-0.5">
          {value.map((email) => (
            <EmailLink key={email} email={email} className="max-w-full" />
          ))}
        </span>
      );
    }
    return <ChipList values={value} max={8} />;
  }
  if (typeof value === "number") return field.key === "yearFounded" ? String(value) : value.toLocaleString("en-US");
  if (field.type === "date") return formatDate(value);
  if (field.key === "taxId") return <span className="normal-nums">{formatTin(value)}</span>;
  if (/website$/i.test(field.key) || field.key === "websiteDomain") return websiteLink(value);
  if (/email$/i.test(field.key)) return <EmailLink email={value} className="max-w-full" />;
  if (/phone$/i.test(field.key)) return <PhoneLink phone={value} />;
  if (/File$/.test(field.key)) return <FileName name={value} full />;
  if (MONO_KEYS.has(field.key)) return <span className="font-mono text-xs break-all">{value}</span>;
  // "3-10 Employees" under an employees label: the unit is already in the label.
  if (/^employees/i.test(field.key)) return value.replace(/\s+Employees?$/i, "");
  return value;
}

/** Trims text and drops blank list items, so whitespace never counts as a value. */
export function cleanValue(value: FieldValue): FieldValue {
  if (typeof value === "string") return value.trim() || null;
  if (Array.isArray(value)) return value.map((item) => item.trim()).filter(Boolean);
  return value;
}

/** A value that failed cleaning: the raw text in mono, with the reason in a tooltip. */
function flaggedValue(value: ReactNode, flag: Flag): ReactNode {
  return (
    <span className="inline-flex items-center">
      {value ?? <span className="font-mono text-xs text-possible">{flag.raw}</span>}
      <FlagDot flags={[flag]} />
    </span>
  );
}

/** Shorter display labels, so the label column stays one line. */
const SHORT_LABELS: Record<string, string> = {
  employeesOnJobSite: "Staff on job sites",
  employeesWithPolicyAccess: "Policyholder access",
  subcontractedPersonnel: "Subcontractors on site",
  workersCompCoverage: "Workers comp",
  offersEmergencyServices: "24/7 emergency",
  offersFinancing: "Financing",
  ownsVehicles: "Company vehicles",
  hasQualityAssurance: "Quality assurance",
  servesMultipleStates: "Multiple states",
  newAssignmentsEmail: "Assignments email",
  contactMethods: "Contact methods",
  zonedCommercial: "Zoned commercial",
  hasMultipleLocations: "Multiple locations",
  syncSelected: "Sharing / sync",
  onboardRequestedOn: "Onboarding requested",
  submissionRequestedOn: "Submission requested",
  backgroundCheckLevel: "Background check",
  backgroundCheckSource: "Check source",
  financialScreenStatus: "Financial screen",
  certificationTypes: "Certification types",
  licenseTypes: "License types",
  sosFiledOn: "SOS filing",
  attestationOnFile: "Attestation on file",
  usesXactanalysis: "Uses XactAnalysis",
  additionalLegalNames: "Other legal names",
  zohoCreatedAt: "Created",
  legalName: "Legal name",
  companyType: "Company type",
  multiLocation: "Multi-location",
  bgcAttestationFile: "BGC attestation",
  wcAttestationFile: "WC attestation",
  financialReportFile: "Financial report",
  w9File: "Signed W-9",
};

const isBlank = (value: ReactNode) => value === null || value === undefined || value === "" || value === false;

/** Label/value rows for a section's fields; `overrides` replace the default rendering per key. Every field gets a row. */
export function fieldRows(
  fields: FieldDef[],
  profile: Pick<ProfileDetail, "values" | "flagged">,
  overrides: Record<string, ReactNode> = {},
): FieldRow[] {
  const flags = new Map(profile.flagged.map((flag) => [flag.field, flag]));
  return fields.map((field) => {
    const flag = flags.get(field.key);
    const base = field.key in overrides ? overrides[field.key] : renderValue(field, profile.values[field.key] ?? null);
    const label = SHORT_LABELS[field.key] ?? field.label;
    if (flag) return { key: field.key, label, value: flaggedValue(isBlank(base) ? null : base, flag), empty: false };
    return row(field.key, label, base);
  });
}

/** A computed row (not one of the synced fields). */
export const extraRow = (key: string, label: string, value: ReactNode): FieldRow[] => [row(key, label, value)];

const row = (key: string, label: string, value: ReactNode): FieldRow =>
  isBlank(value) ? { key, label, value: MISSING, empty: true } : { key, label, value, empty: false };

const MISSING = <span className="text-xs font-medium text-possible">Missing</span>;
