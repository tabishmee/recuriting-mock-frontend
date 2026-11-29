import { describe, expect, it } from "vitest";
import { LEGACY_PROFILE_KEYS, PROFILE_DEFAULT_COLUMNS, PROFILE_MAX_COLUMNS } from "@/config/profile-columns";
import { pickColumnIds, resolveColumnIds, splitColumnIds } from "./columns";

const valid = new Set(["status", "location", "initialClient", "services", "credentialingEmail", "dataIssues", "licenseType", "yearFounded"]);
const options = { valid, defaults: PROFILE_DEFAULT_COLUMNS, max: PROFILE_MAX_COLUMNS, aliases: LEGACY_PROFILE_KEYS };

describe("column ids", () => {
  it("splits a comma list and keeps a missing value apart from an empty one", () => {
    expect(splitColumnIds("status, licenseType,,")).toEqual(["status", "licenseType"]);
    expect(splitColumnIds("")).toEqual([]);
    expect(splitColumnIds(null)).toBeNull();
  });

  it("maps old keys, drops unknown and repeated ids, and caps the list", () => {
    expect(pickColumnIds(["profileStatus", "status", "nope", "initialClientOnBoardingInformation"], valid, 6, LEGACY_PROFILE_KEYS)).toEqual([
      "status",
      "initialClient",
    ]);
    expect(pickColumnIds([...valid], valid, 3)).toHaveLength(3);
  });

  it("prefers the URL, then the remembered choice, then the defaults", () => {
    expect(resolveColumnIds({ url: "licenseType,yearFounded", remembered: "status" }, options)).toEqual(["licenseType", "yearFounded"]);
    expect(resolveColumnIds({ url: "unknownOnly", remembered: "status,licenseType" }, options)).toEqual(["status", "licenseType"]);
    expect(resolveColumnIds({ url: null, remembered: null }, options)).toEqual(PROFILE_DEFAULT_COLUMNS);
    // An empty remembered choice means "just the Profile column".
    expect(resolveColumnIds({ remembered: "" }, options)).toEqual([]);
  });

  it("upgrades a saved choice from the old report keys", () => {
    const old = "profileStatus,primaryCredentialingContactEmailCompanyInformation,initialClientOnBoardingInformation";
    expect(resolveColumnIds({ remembered: old }, options)).toEqual(["status", "credentialingEmail", "initialClient"]);
  });
});
