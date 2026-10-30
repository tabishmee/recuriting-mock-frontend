import {
  BACKGROUND_CHECK_LEVELS,
  CAN_PROVINCES,
  CLIENTS,
  COMPLIANCE_STATUSES,
  INSURANCE_STATUSES,
  PROFILE_GROUPS,
  PROFILE_STATUSES,
  US_STATES,
} from "@/config/constants";
import type { Client, DataIssue, Profile } from "@/lib/types";
import { now } from "@/lib/utils/clock";
import { createSeededFaker, isoDay, type SeededFaker } from "./seed";

const COMPANY_KINDS = [
  { word: "Roofing", services: ["Roofing"] },
  { word: "Exteriors", services: ["Roofing", "GC"] },
  { word: "Construction", services: ["GC"] },
  { word: "Contracting", services: ["GC", "Roofing"] },
  { word: "Restoration", services: ["Water Mitigation", "Fire & Smoke", "Mold"] },
  { word: "Builders", services: ["GC"] },
  { word: "Tree Service", services: ["Tree Removal"] },
  { word: "Plumbing", services: ["Plumbing"] },
  { word: "Home Services", services: ["Boardup & Tarping", "Contents"] },
] as const;

const EXTRA_SERVICES = ["GC", "Roofing", "Water Mitigation", "Boardup & Tarping", "Contents", "Mold"];

const MSC_BY_SERVICE: Record<string, string[]> = {
  Roofing: ["Residential Roofing - Shingle", "Commercial Roofing - Flat", "Roofing - Storm Repair"],
  GC: ["General Contracting - Repairs", "General Contracting - Remodel"],
  "Water Mitigation": ["Water Mitigation - Extraction", "Water Mitigation - Drying"],
  "Fire & Smoke": ["Fire & Smoke - Cleaning"],
  Mold: ["Mold - Remediation"],
  "Tree Removal": ["Tree Removal - Emergency"],
  Plumbing: ["Plumbing - Repair"],
  "Boardup & Tarping": ["Boardup & Tarping - Emergency"],
  Contents: ["Contents - Pack-out"],
};

const STATE_WEIGHTS = US_STATES.map((state) => ({
  value: state,
  weight: ["TX", "FL", "GA", "NC", "OK", "LA"].includes(state) ? 6 : 2,
}));

function pickRegion(faker: SeededFaker) {
  if (faker.number.float() < 0.05) {
    return { country: "CAN" as const, state: faker.helpers.arrayElement(CAN_PROVINCES) };
  }
  return { country: "US" as const, state: faker.helpers.weightedArrayElement(STATE_WEIGHTS) };
}

function makeEmail(faker: SeededFaker, first: string, domain: string) {
  const roll = faker.number.float();
  const local = first.toLowerCase().replace(/[^a-z]/g, "");
  if (roll < 0.03) return { email: `${local}@@${domain}`, issue: "invalid_email" as const };
  if (roll < 0.045) return { email: `${local}@${domain.split(".")[0]}`, issue: "invalid_email" as const };
  if (roll < 0.065) return { email: null, issue: "missing_email" as const };
  return { email: `${local}@${domain}`, issue: null };
}

function makeProfile(faker: SeededFaker, index: number): Profile {
  const kind = faker.helpers.arrayElement(COMPANY_KINDS);
  const surname = faker.person.lastName();
  const legalCompanyName = `${surname} ${kind.word} ${faker.helpers.arrayElement(["LLC", "Inc.", "Co.", "Group"])}`;
  const domain = `${surname}${kind.word}`.toLowerCase().replace(/[^a-z]/g, "") + ".com";
  const extras = faker.helpers.arrayElements(EXTRA_SERVICES, { min: 0, max: 2 });
  const servicesPerformed = [...new Set<string>([...kind.services, ...extras])];
  const region = pickRegion(faker);
  const first = faker.person.firstName();
  const { email, issue: emailIssue } = makeEmail(faker, first, domain);
  const issues: DataIssue[] = emailIssue ? [emailIssue] : [];

  const hasPhone = faker.number.float() > 0.03;
  const hasState = faker.number.float() > 0.02;
  const yearFounded = faker.number.float() > 0.03 ? faker.number.int({ min: 1978, max: 2024 }) : null;
  if (!hasPhone) issues.push("missing_phone");
  if (!hasState) issues.push("missing_state");
  if (yearFounded === null) issues.push("missing_year_founded");

  const initialClient = faker.helpers.arrayElement(CLIENTS);
  const activeClients = [
    ...new Set<Client>([initialClient, ...faker.helpers.arrayElements(CLIENTS, { min: 0, max: 2 })]),
  ];
  const clientCompliance = Object.fromEntries(
    activeClients.map((client) => [
      client,
      faker.helpers.weightedArrayElement([
        { value: COMPLIANCE_STATUSES[0], weight: 6 },
        { value: COMPLIANCE_STATUSES[1], weight: 2 },
        { value: COMPLIANCE_STATUSES[2], weight: 1 },
        { value: COMPLIANCE_STATUSES[3], weight: 1 },
      ]),
    ]),
  );

  const cplExpDate = isoDay(faker.date.between({ from: "2026-08-15", to: "2028-06-30" }));
  if (cplExpDate < isoDay(now())) issues.push("expired_cpl");
  const has = (service: string) => servicesPerformed.includes(service);
  const limit = () => faker.helpers.arrayElement([500_000, 1_000_000, 2_000_000, null]);

  return {
    id: `PG-${String(100001 + index)}`,
    profileName: `${surname} ${kind.word}`,
    profileStatus: faker.helpers.weightedArrayElement(
      PROFILE_STATUSES.map((value, position) => ({ value, weight: [10, 3, 4, 2, 1, 1][position] })),
    ),
    dba: faker.number.float() < 0.3 ? `${surname} ${faker.helpers.arrayElement(["Pro", "Storm", "Elite"])} ${kind.word}` : null,
    legalCompanyName,
    address: faker.location.streetAddress(),
    city: faker.location.city(),
    state: hasState ? region.state : null,
    zip: faker.location.zipCode("#####"),
    stateByZip: region.state,
    countyByZip: `${faker.location.county()}`,
    country: region.country,
    initialClient,
    activeClients,
    backgroundCheckLevel: faker.helpers.arrayElement([...BACKGROUND_CHECK_LEVELS, null]),
    numberOfEmployees: faker.number.float() < 0.95 ? faker.number.int({ min: 1, max: 120 }) : null,
    yearFounded,
    servicesPerformed,
    mscStrings: servicesPerformed.flatMap((service) => MSC_BY_SERVICE[service]?.slice(0, 2) ?? []),
    servicesGC: has("GC"),
    servicesWaterMitigation: has("Water Mitigation"),
    servicesRoofing: has("Roofing"),
    servicesBoardupTarping: has("Boardup & Tarping"),
    servicesContents: has("Contents"),
    servicesFireSmoke: has("Fire & Smoke"),
    servicesMold: has("Mold"),
    servicesPlumbing: has("Plumbing"),
    servicesTreeRemoval: has("Tree Removal"),
    xactimateAddress: faker.number.float() < 0.55 ? `${first.slice(0, 1)}${surname}`.toUpperCase() : null,
    symbilityId: faker.number.float() < 0.3 ? `SYM-${faker.string.numeric(6)}` : null,
    micaId: faker.number.float() < 0.25 ? `MICA-${faker.string.numeric(5)}` : null,
    usesMica: faker.helpers.arrayElement([true, false, null]),
    pocName: `${first} ${surname}`,
    businessPhone: hasPhone ? faker.phone.number({ style: "national" }) : null,
    credentialingEmail: email,
    website: faker.number.float() < 0.7 ? `https://www.${domain}` : null,
    uniqueId: faker.string.alphanumeric({ length: 10, casing: "upper" }),
    masterElite: has("Roofing") && faker.number.float() < 0.35,
    uniqueIdOwensCorning: has("Roofing") && faker.number.float() < 0.4 ? `OC-${faker.string.numeric(7)}` : null,
    platinumPreferred: has("Roofing") && faker.number.float() < 0.15,
    clientCompliance,
    uniqueIdContractorConnection: activeClients.includes("Contractor Connection") ? `CC-${faker.string.numeric(6)}` : null,
    clientInsuranceStatus: faker.helpers.arrayElement([...INSURANCE_STATUSES, INSURANCE_STATUSES[0]]),
    alPolicyLimits: limit(),
    cplExpDate,
    glPolicyLimits: limit(),
    ulPolicyLimits: limit(),
    wcElPolicyLimits: limit(),
    profileGroup: faker.helpers.arrayElement([...PROFILE_GROUPS, null]),
    dataIssues: issues,
    lastSyncedAt: faker.date.recent({ days: 1 }).toISOString(),
  };
}

export const MOCK_PROFILE_COUNT = 2000;

export function generateProfiles(count = MOCK_PROFILE_COUNT): Profile[] {
  const faker = createSeededFaker(2026);
  return Array.from({ length: count }, (_, index) => makeProfile(faker, index));
}
