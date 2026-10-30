import type { FieldDefinition } from "@/lib/types";
import {
  BACKGROUND_CHECK_LEVELS,
  CLIENTS,
  COMPLIANCE_STATUSES,
  COUNTRIES,
  INSURANCE_STATUSES,
  PROFILE_GROUPS,
  PROFILE_STATUSES,
  REGIONS,
  SERVICES,
} from "./constants";

type Def = Omit<FieldDefinition, "filterable"> & { filterable?: boolean };

const service = (key: string, label: string): Def => ({
  key,
  label: `Services - ${label}`,
  section: "Services",
  type: "boolean",
});

const DEFINITIONS: Def[] = [
  // Company
  { key: "id", label: "ProfileId", section: "Company", type: "text", filterable: false },
  { key: "profileName", label: "Profile Name", section: "Company", type: "text" },
  { key: "profileStatus", label: "ProfileStatus", section: "Company", type: "enum", options: [...PROFILE_STATUSES] },
  { key: "dba", label: "DBA", section: "Company", type: "text" },
  { key: "legalCompanyName", label: "Legal Company Name", section: "Company", type: "text" },
  { key: "numberOfEmployees", label: "Number of Employees", section: "Company", type: "number" },
  { key: "yearFounded", label: "Year Founded", section: "Company", type: "number" },
  { key: "yearsInBusiness", label: "Years in Business", section: "Company", type: "number", derived: true },
  { key: "profileGroup", label: "Profile Group", section: "Company", type: "enum", options: [...PROFILE_GROUPS] },
  { key: "website", label: "Website", section: "Company", type: "text" },
  // Location
  { key: "address", label: "Address", section: "Location", type: "text", filterable: false },
  { key: "city", label: "City", section: "Location", type: "text" },
  { key: "state", label: "State/Province", section: "Location", type: "enum", options: [...REGIONS] },
  { key: "zip", label: "Zip/Postal Code", section: "Location", type: "text" },
  { key: "stateByZip", label: "State By Zip", section: "Location", type: "enum", options: [...REGIONS] },
  { key: "countyByZip", label: "County By Zip", section: "Location", type: "text" },
  { key: "country", label: "Is Location US or CAN?", section: "Location", type: "enum", options: [...COUNTRIES] },
  // Contact
  { key: "pocName", label: "POC Name", section: "Contact", type: "text" },
  { key: "businessPhone", label: "Business Phone Number", section: "Contact", type: "text" },
  { key: "credentialingEmail", label: "Primary Credentialing Contact Email", section: "Contact", type: "text" },
  // Services
  { key: "servicesPerformed", label: "Services Performed", section: "Services", type: "multi", options: [...SERVICES] },
  { key: "mscStrings", label: "MSC Strings", section: "Services", type: "text" },
  service("servicesGC", "GC"),
  service("servicesWaterMitigation", "Water Mitigation"),
  service("servicesRoofing", "Roofing"),
  service("servicesBoardupTarping", "Boardup & Tarping"),
  service("servicesContents", "Contents"),
  service("servicesFireSmoke", "Fire & Smoke"),
  service("servicesMold", "Mold"),
  service("servicesPlumbing", "Plumbing"),
  service("servicesTreeRemoval", "Tree Removal"),
  // Platforms & IDs
  { key: "xactimateAddress", label: "Xactimate Address", section: "Platforms & IDs", type: "text" },
  { key: "symbilityId", label: "Symbility ID", section: "Platforms & IDs", type: "text" },
  { key: "micaId", label: "MICA ID", section: "Platforms & IDs", type: "text" },
  { key: "usesMica", label: "Do you use MICA?", section: "Platforms & IDs", type: "boolean" },
  { key: "uniqueId", label: "Unique ID", section: "Platforms & IDs", type: "text", filterable: false },
  { key: "masterElite", label: "Master Elite", section: "Platforms & IDs", type: "boolean" },
  { key: "uniqueIdOwensCorning", label: "UniqueID - Owens Corning", section: "Platforms & IDs", type: "text" },
  { key: "platinumPreferred", label: "Platinum Preferred", section: "Platforms & IDs", type: "boolean" },
  { key: "uniqueIdContractorConnection", label: "UniqueID - Contractor Connection", section: "Platforms & IDs", type: "text" },
  // Compliance
  { key: "initialClient", label: "Initial Client", section: "Compliance", type: "enum", options: [...CLIENTS] },
  { key: "activeClients", label: "Active Clients", section: "Compliance", type: "multi", options: [...CLIENTS] },
  {
    key: "backgroundCheckLevel",
    label: "Background Check Level",
    section: "Compliance",
    type: "enum",
    options: [...BACKGROUND_CHECK_LEVELS],
  },
  ...CLIENTS.map(
    (client): Def => ({
      key: `clientCompliance.${client}`,
      label: `Client Compliance Status - ${client}`,
      section: "Compliance",
      type: "enum",
      options: [...COMPLIANCE_STATUSES],
    }),
  ),
  // Insurance
  {
    key: "clientInsuranceStatus",
    label: "Client Insurance Status",
    section: "Insurance",
    type: "enum",
    options: [...INSURANCE_STATUSES],
  },
  { key: "alPolicyLimits", label: "AL Policy Limits", section: "Insurance", type: "number" },
  { key: "cplExpDate", label: "CPL Exp Date", section: "Insurance", type: "date" },
  { key: "glPolicyLimits", label: "GL Policy Limits", section: "Insurance", type: "number" },
  { key: "ulPolicyLimits", label: "UL Policy Limits", section: "Insurance", type: "number" },
  { key: "wcElPolicyLimits", label: "WC/EL Policy Limits", section: "Insurance", type: "number" },
];

/** Seed for the field library. Admins can toggle `filterable` in Settings. */
export const FIELD_LIBRARY: FieldDefinition[] = DEFINITIONS.map((definition) => ({
  filterable: true,
  ...definition,
}));
