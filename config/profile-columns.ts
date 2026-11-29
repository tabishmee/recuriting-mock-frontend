/** Profile table column settings shared by the server page and the client table. */

/** The quick-view columns until a user picks their own (max 6, plus Profile). */
export const PROFILE_DEFAULT_COLUMNS = ["status", "location", "initialClient", "services", "credentialingEmail", "dataIssues"];
export const PROFILE_MAX_COLUMNS = 6;

/** The fixed first column; always shown, its value comes with every row. */
export const PROFILE_NAME_COLUMN = "name";

/** Remembers the visible columns so the server asks the API for just those values. */
export const PROFILE_COLUMNS_COOKIE = "profiles.columns";
/** Where the choice lived before it moved to a cookie; carried over once. */
export const PROFILE_COLUMNS_LEGACY_STORAGE = "profiles.columns.v1";
/** `?cols=status,licenseType` shows these columns instead of the remembered ones (shareable). */
export const PROFILE_COLUMNS_PARAM = "cols";

/** Column ids from the old single-report model (mirrors LEGACY_KEYS in the API registry). */
export const LEGACY_PROFILE_KEYS: Record<string, string> = {
  profileName: "name",
  profileStatus: "status",
  dBACompanyInformation: "dba",
  legalCompanyNameCompanyInformation: "legalName",
  addressPhysicalBusinessLocationAddress: "address",
  cityPhysicalBusinessLocationAddress: "city",
  stateProvincePhysicalBusinessLocationAddress: "state",
  zipPostalCodePhysicalBusinessLocationAddress: "zip",
  stateByZipServiceTerritory: "statesServed",
  countyByZipServiceTerritory: "countiesServed",
  isLocationUSOrCAN: "country",
  initialClientOnBoardingInformation: "initialClient",
  activeClientsOnBoardingInformation: "activeClients",
  additionalProgramsSelected: "programsOptedIn",
  backgroundCheckLevelComplianceTracking: "backgroundCheckLevel",
  certificationTypesSubmitted: "certificationTypes",
  licenseTypesSubmitted: "licenseTypes",
  numberOfEmployeesCompanyInformation: "employees",
  yearFoundedCompanyInformation: "yearFounded",
  websiteCompanyInformation: "website",
  offerEmergencyServices: "offersEmergencyServices",
  servicesPerformedServicesPerformed: "servicesPerformed",
  pOCNameOnBoardingInformation: "pocName",
  businessPhoneNumberCompanyInformation: "businessPhone",
  primaryCredentialingContactEmailCompanyInformation: "credentialingEmail",
  xactimateAddressSoftwareAndTechnology: "xactimateAddress",
  symbilityIDSoftwareAndTechnology: "symbilityId",
  mICAIDSoftwareAndTechnology: "micaId",
  doYouUseMICASoftwareAndTechnology: "usesMica",
  aLPolicyLimitsInsurancePolicyTracking: "alLimits",
  gLPolicyLimitsInsurancePolicyTracking: "glLimits",
  uLPolicyLimitsInsurancePolicyTracking: "ulLimits",
  wCELPolicyLimitsInsurancePolicyTracking: "wcElLimits",
  cPLExpDateInsurancePolicyTracking: "cplExpiresOn",
};

export const currentProfileKey = (key: string): string => LEGACY_PROFILE_KEYS[key] ?? key;

/** Sections backed by a related table, with the noun for one of its rows. */
export const RELATED_SECTIONS: Record<string, string> = {
  "Owners & personnel": "person",
  Licenses: "license",
  Certifications: "certification",
  "Client sections": "client program",
  "FORTIFIED personnel": "FORTIFIED person",
  "COI requests": "COI request",
  "ICU uploads": "insurance upload",
};
