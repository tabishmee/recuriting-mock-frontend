import {
  Briefcase,
  Building2,
  Cpu,
  Database,
  FileText,
  Handshake,
  IdCard,
  MapPin,
  Phone,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import { ChipList } from "@/components/display/chip-list";
import { Card } from "@/components/ui/card";
import { INSURANCE_KEYS, splitService } from "@/lib/profiles/detail";
import type { ProfileDetail } from "@/lib/types";
import { cn } from "@/lib/utils/cn";
import { CountyCoverage } from "./county-coverage";
import { FlagDot } from "./detail/cells";
import { FieldVisibility } from "./detail/field-visibility";
import { Masonry } from "./detail/masonry";
import { cleanValue, extraRow, fieldRows, HIDE_WHEN_EMPTY, type FieldDef, type FieldRow } from "./profile-values";

type Profile = ProfileDetail;

type CardDef = { title: string; icon: LucideIcon; rows: FieldRow[] };

/** One section: a title, then label/value rows. Empty rows hide with the switch, and are tinted when shown. */
function FieldCard({ title, icon: Icon, rows }: CardDef) {
  const filled = rows.some((row) => !row.empty);
  return (
    <Card className={cn("overflow-hidden", !filled && HIDE_WHEN_EMPTY)}>
      <h2 className="flex items-center gap-2 border-b border-border px-4 py-2.5 text-sm font-semibold text-ink">
        <Icon aria-hidden className="size-4 text-ink-muted" />
        {title}
      </h2>
      <dl className="divide-y divide-border/60">
        {rows.map((row) => (
          <div
            key={row.key}
            className={cn(
              "grid grid-cols-1 gap-0.5 px-4 py-2 text-sm sm:grid-cols-[10.5rem_minmax(0,1fr)] sm:gap-4",
              row.empty && cn(HIDE_WHEN_EMPTY, "bg-possible-soft/45"),
            )}
          >
            <dt className="text-ink-muted">{row.label}</dt>
            <dd className="min-w-0 break-words text-ink">{row.value}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}

const fieldsOf = (profile: Profile, title: string, skip: string[] = []): FieldDef[] =>
  (profile.sections.find((section) => section.title === title)?.fields ?? []).filter((field) => !skip.includes(field.key));

const text = (profile: Profile, key: string) => {
  const value = cleanValue(profile.values[key] ?? null);
  return typeof value === "string" ? value : null;
};

/** "9420 Delegates Drive, Ste 450 · Orlando, FL 32837", with any flagged parts shown raw. */
function address(profile: Profile, keys: { line1: string; line2?: string; city: string; state: string; zip: string }) {
  const flags = profile.flagged.filter((flag) => Object.values(keys).includes(flag.field));
  const raw = (key: string) => text(profile, key) ?? flags.find((flag) => flag.field === key)?.raw ?? null;
  const street = [raw(keys.line1), keys.line2 ? raw(keys.line2) : null].filter(Boolean).join(", ");
  const place = [[raw(keys.city), raw(keys.state)].filter(Boolean).join(", "), raw(keys.zip)].filter(Boolean).join(" ");
  if (!street && !place) return null;
  return (
    <span className="inline-flex items-start">
      <span>
        {street ? <span className="block">{street}</span> : null}
        {place ? <span className="block text-ink-muted">{place}</span> : null}
      </span>
      <FlagDot flags={flags} />
    </span>
  );
}

const PHYSICAL = { line1: "address", line2: "addressLine2", city: "city", state: "state", zip: "zip" };
const MAILING = { line1: "mailingAddress", line2: "mailingAddressLine2", city: "mailingCity", state: "mailingState", zip: "mailingZip" };

/** Services performed, grouped: "Contractor 12" then its services as chips. */
function ServicesPerformed({ services }: { services: string[] }) {
  if (!services.length) return null;
  const groups = new Map<string, string[]>();
  for (const service of services) {
    const { group, name } = splitService(service);
    groups.set(group, [...(groups.get(group) ?? []), name]);
  }
  return (
    <ul className="space-y-2.5">
      {[...groups].map(([group, names]) => (
        <li key={group}>
          <p className="mb-1 text-ink">
            {group} <span className="text-xs text-ink-muted tabular-nums">{names.length}</span>
          </p>
          <ChipList values={names} max={8} />
        </li>
      ))}
    </ul>
  );
}

/** Fields already in the page header (title, contact line, key facts). */
const IN_HEADER = ["taxId", "yearFounded", "employees", "websiteDomain", "legalName", "dba"];
const PROFILE_SKIP = ["name", "status", "profileId"];

const KNOWN_SECTIONS = new Set(["Profile", "Company", "Contact", "Location", "Services & territory", "Clients & programs", "Compliance", "Insurance", "Software & technology", "Documents"]);

/** Overview tab: every profile field, grouped into cards in two fixed columns; empty fields show with the switch. */
export function ProfileOverview({ profile }: { profile: Profile }) {
  const list = (key: string) => {
    const value = cleanValue(profile.values[key] ?? null);
    return Array.isArray(value) ? value : [];
  };
  const owners = profile.personnel.filter((person) => person.role === "Owner" && person.name).map((person) => person.name!);
  const physical = address(profile, PHYSICAL);
  const mailing = address(profile, MAILING);
  const sameMailing = (["line1", "line2", "city", "state", "zip"] as const).every((part) => text(profile, MAILING[part]) === text(profile, PHYSICAL[part]));
  const locationKeys = [...Object.values(PHYSICAL), ...Object.values(MAILING)];
  const countyList = list("countiesServed");
  // The header shows one group (franchisor first) and the initial client; the rest stays here.
  const profileSkip = [...PROFILE_SKIP, text(profile, "franchisorGroup") ? "franchisorGroup" : "profileGroup"];
  if (text(profile, "description") && [profile.name, profile.dba].includes(text(profile, "description"))) profileSkip.push("description");

  const left: CardDef[] = [
    { title: "Company", icon: Building2, rows: fieldRows(fieldsOf(profile, "Company", IN_HEADER), profile) },
    {
      title: "Contact",
      icon: Phone,
      rows: [
        ...fieldRows(fieldsOf(profile, "Contact"), profile),
        ...extraRow("owners", "Owners", owners.length ? <ChipList values={owners} max={6} tone="neutral" /> : null),
      ],
    },
    {
      title: "Location",
      icon: MapPin,
      rows: [
        ...extraRow("physical", "Physical address", physical),
        ...extraRow("mailing", "Mailing address", mailing && sameMailing && physical ? <span className="text-ink-muted">Same as physical</span> : mailing),
        ...fieldRows(fieldsOf(profile, "Location", locationKeys), profile),
      ],
    },
    { title: "Clients & programs", icon: Handshake, rows: fieldRows(fieldsOf(profile, "Clients & programs", ["initialClient"]), profile) },
  ];
  const right: CardDef[] = [
    {
      title: "Services & territory",
      icon: Briefcase,
      rows: [
        ...extraRow("services", "Service groups", profile.services.length ? <ChipList values={profile.services} tone="accent" max={10} /> : null),
        ...fieldRows(fieldsOf(profile, "Services & territory"), profile, {
          servicesPerformed: list("servicesPerformed").length ? <ServicesPerformed services={list("servicesPerformed")} /> : null,
          statesServed: list("statesServed").length ? <ChipList values={list("statesServed")} max={14} /> : null,
          countiesServed: countyList.length ? <CountyCoverage counties={countyList} /> : null,
        }),
      ],
    },
    { title: "Compliance", icon: ShieldCheck, rows: fieldRows(fieldsOf(profile, "Compliance"), profile) },
    { title: "Software & technology", icon: Cpu, rows: fieldRows(fieldsOf(profile, "Software & technology"), profile) },
    { title: "Documents", icon: FileText, rows: fieldRows(fieldsOf(profile, "Documents"), profile) },
    ...profile.sections
      .filter((section) => !KNOWN_SECTIONS.has(section.title))
      .map((section) => ({ title: section.title, icon: Database, rows: fieldRows(section.fields.filter((field) => !INSURANCE_KEYS.has(field.key)), profile) })),
    {
      title: "Profile record",
      icon: IdCard,
      rows: [
        ...extraRow("id", "Profile ID", <span className="font-mono text-xs break-all">{profile.id}</span>),
        ...fieldRows(fieldsOf(profile, "Profile", profileSkip), profile),
      ],
    },
  ];
  const cards = [...left, ...right];
  const rows = cards.flatMap((card) => card.rows);
  // A rough height per card (header + rows, more for chip lists) for the first layout; Masonry then measures.
  const estimate = (card: CardDef) => 2 + card.rows.filter((row) => !row.empty).length + (card.title === "Services & territory" ? 6 : 0);
  return (
    <FieldVisibility filled={rows.filter((row) => !row.empty).length} total={rows.length}>
      <Masonry estimates={cards.map(estimate)}>
        {cards.map((card) => (
          <FieldCard key={card.title} {...card} />
        ))}
      </Masonry>
    </FieldVisibility>
  );
}
