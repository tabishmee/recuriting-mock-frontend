import { describe, expect, it, vi } from "vitest";

// Repositories mark reads as request-time via next/server; outside Next it's a no-op.
vi.mock("next/server", () => ({ connection: async () => undefined }));
// Settings also talk to the API, which these tests never reach.
vi.mock("@/lib/api/campaigns", () => ({ criteriaApi: {}, settingsApi: {} }));

const { inviteUser } = await import("./settings");
const { authenticate, changePassword, getCredentialState, issueTemporaryPassword } = await import("./auth");
const { DEFAULT_ADMIN } = await import("@/config/auth");

describe("credentials", () => {
  it("signs in the default admin from config and flags the default password", async () => {
    const result = await authenticate(DEFAULT_ADMIN.email.toUpperCase(), DEFAULT_ADMIN.password);
    expect(result?.user.id).toBe(DEFAULT_ADMIN.id);
    expect(result?.credential.usesDefaultPassword).toBe(true);
    expect(await authenticate(DEFAULT_ADMIN.email, "wrong-password")).toBeNull();
  });

  it("gives an invited user a temporary password that must be changed", async () => {
    const user = await inviteUser({ name: "Casey Lin", email: "casey.lin@example.com", role: "recruiter" });
    if (typeof user === "string") throw new Error(user);
    expect(await authenticate(user.email, "anything")).toBeNull();

    const temporary = await issueTemporaryPassword(user.id);
    const first = await authenticate(user.email, temporary);
    expect(first?.credential.mustChange).toBe(true);
    expect(first?.user.status).toBe("active");

    expect(await changePassword(user.id, "not-it", "NewPassw0rd")).toMatch(/incorrect/);
    expect(await changePassword(user.id, temporary, "NewPassw0rd")).toBeNull();
    expect(await getCredentialState(user.id)).toEqual({ mustChange: false, usesDefaultPassword: false });
    expect(await authenticate(user.email, temporary)).toBeNull();
    expect((await authenticate(user.email, "NewPassw0rd"))?.user.id).toBe(user.id);
  });
});
