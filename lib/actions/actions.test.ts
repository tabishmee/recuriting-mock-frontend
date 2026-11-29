import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// Server actions outside Next: session, backend and request headers stubbed.
const mocks = vi.hoisted(() => ({
  session: vi.fn(),
  readSession: vi.fn(),
  startSession: vi.fn(),
  headers: vi.fn(),
  signIn: vi.fn(),
  changePassword: vi.fn(),
  updateProfile: vi.fn(),
  signOutEverywhere: vi.fn(),
  preview: vi.fn(),
}));
vi.mock("server-only", () => ({}));
vi.mock("react", async (original) => ({ ...(await original<typeof import("react")>()), cache: <T>(fn: T) => fn }));
vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Error(`REDIRECT ${url}`);
  },
}));
vi.mock("next/headers", () => ({ headers: mocks.headers }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/lib/auth/session", () => ({ readSession: mocks.readSession, startSession: mocks.startSession, endSession: vi.fn() }));
vi.mock("@/lib/api/users", () => ({
  authApi: { session: mocks.session, signIn: mocks.signIn, changePassword: mocks.changePassword, updateProfile: mocks.updateProfile, signOutEverywhere: mocks.signOutEverywhere },
}));
vi.mock("@/lib/data/content", () => ({ previewQuestionSet: mocks.preview }));

const { changePasswordAction, loginAction, signOutOtherDevicesAction, updateProfileAction } = await import("./auth");
const { previewQuestionSetAction } = await import("./content");

const user = { id: "u-admin", name: "System Administrator", email: "admin@example.com", role: "admin", status: "active", usesDefaultPassword: false };
const question = { id: "q1", prompt: "How many crews do you run?", answerType: "number", options: [], required: true, condition: null };

beforeEach(() => {
  vi.clearAllMocks();
  mocks.readSession.mockResolvedValue({ sub: "u-admin", ver: 1, exp: Date.now() + 60_000 });
  mocks.session.mockResolvedValue(user);
  mocks.headers.mockResolvedValue(new Headers({ "x-real-ip": "203.0.113.7", "x-forwarded-for": "198.51.100.1, 203.0.113.9" }));
  mocks.preview.mockResolvedValue({ html: "<p>preview</p>", questions: 1 });
});
afterEach(() => vi.unstubAllEnvs());

describe("while the default password is in use", () => {
  beforeEach(() => mocks.session.mockResolvedValue({ ...user, usesDefaultPassword: true }));

  it("still lets the person change their password, profile and other sessions", async () => {
    mocks.changePassword.mockResolvedValue({ sessionVersion: 2 });
    mocks.updateProfile.mockResolvedValue({ ...user, name: "Ada" });
    mocks.signOutEverywhere.mockResolvedValue({ sessionVersion: 3 });
    await expect(changePasswordAction({ currentPassword: "RES@admin", newPassword: "Passw0rd!", confirmPassword: "Passw0rd!" })).resolves.toEqual({ ok: true, data: undefined });
    await expect(updateProfileAction({ name: "Ada" })).resolves.toMatchObject({ ok: true });
    await expect(signOutOtherDevicesAction()).resolves.toEqual({ ok: true, data: undefined });
    expect(mocks.startSession).toHaveBeenCalledWith("u-admin", 2);
  });

  it("refuses every other action", async () => {
    await expect(previewQuestionSetAction({ questions: [question] as never })).resolves.toEqual({ ok: false, error: "Change the default password first." });
    expect(mocks.preview).not.toHaveBeenCalled();
  });
});

describe("previewQuestionSetAction", () => {
  it("sends only questions the form schema accepts, as parsed", async () => {
    const unfinished = { ...question, id: "q2", prompt: "" };
    await previewQuestionSetAction({ questions: [{ ...question, extra: "<script>" }, unfinished, "junk"] as never });
    expect(mocks.preview).toHaveBeenCalledWith({ questions: [question] });
  });

  it("rejects more than 30 questions", async () => {
    await expect(previewQuestionSetAction({ questions: Array(31).fill(question) })).resolves.toMatchObject({ ok: false });
  });
});

describe("loginAction", () => {
  beforeEach(() => mocks.signIn.mockResolvedValue({ user, sessionVersion: 1 }));
  const signIn = (next?: string) => loginAction({ email: "admin@example.com", password: "RES@admin", next });

  it("sends no IP unless TRUSTED_IP_HEADER says which header to trust", async () => {
    vi.stubEnv("TRUSTED_IP_HEADER", "");
    await signIn();
    expect(mocks.signIn).toHaveBeenLastCalledWith({ email: "admin@example.com", password: "RES@admin", ip: undefined });
    vi.stubEnv("TRUSTED_IP_HEADER", "x-forwarded-for");
    await signIn();
    expect(mocks.signIn).toHaveBeenLastCalledWith(expect.objectContaining({ ip: "203.0.113.9" }));
  });

  it("only returns to a same-site page", async () => {
    await expect(signIn("/campaigns?tab=1")).resolves.toEqual({ ok: true, data: { redirectTo: "/campaigns?tab=1" } });
    await expect(signIn("/\\evil.com")).resolves.toEqual({ ok: true, data: { redirectTo: "/overview" } });
  });
});
