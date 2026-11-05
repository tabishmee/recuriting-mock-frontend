import { describe, expect, it } from "vitest";
import { profileGorillaUrl } from "./integrations";

describe("profileGorillaUrl", () => {
  it("builds the ProfileGorilla information-tab link from a Profile ID", () => {
    expect(profileGorillaUrl("1fb0b07c-a5ff-4f40-ad40-a0e7c4f34d3c")).toBe(
      "https://app.profilegorilla.com/#/profile/1fb0b07c-a5ff-4f40-ad40-a0e7c4f34d3c/?tab=information",
    );
  });
});
