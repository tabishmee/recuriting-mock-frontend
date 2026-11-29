import { describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { ApiError, buildUrl, createApiClient, redactPath } from "./client";
import { slowRequestLogger, withApiKey } from "./interceptors";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

describe("buildUrl", () => {
  it("joins paths, comma-joins lists and drops empty values", () => {
    const url = buildUrl("http://api.test/api/v1/", "/profiles", { page: 2, status: ["Active", "Deactivated"], search: "", sort: undefined });
    expect(url.toString()).toBe("http://api.test/api/v1/profiles?page=2&status=Active%2CDeactivated");
  });
});

describe("createApiClient", () => {
  it("runs request interceptors in order and validates the response", async () => {
    const fetcher = vi.fn(async () => json({ data: { id: "p-1" } }));
    const client = createApiClient({ baseUrl: "http://api.test", fetcher });
    const order: string[] = [];
    client.interceptors.request.use((request) => (order.push("first"), request));
    client.interceptors.request.use(withApiKey("secret-key"));
    client.interceptors.request.use((request) => (order.push("third"), request));

    const result = await client.get("/profiles/p-1", { schema: z.object({ data: z.object({ id: z.string() }) }) });

    expect(result.data.id).toBe("p-1");
    expect(order).toEqual(["first", "third"]);
    const [, init] = fetcher.mock.calls[0] as unknown as [URL, RequestInit & { headers: Headers }];
    expect(init.headers.get("x-api-key")).toBe("secret-key");
  });

  it("sends per-call headers alongside the interceptors' ones", async () => {
    const fetcher = vi.fn(async () => json({ data: null }));
    const client = createApiClient({ baseUrl: "http://api.test", fetcher });
    client.interceptors.request.use(withApiKey("secret-key"));
    await client.post("/users/invite", { schema: z.unknown(), body: { name: "A" }, headers: { "x-actor-id": "u-1", "x-actor-version": "3" } });
    const [, init] = fetcher.mock.calls[0] as unknown as [URL, RequestInit & { headers: Headers }];
    expect(init.headers.get("x-actor-id")).toBe("u-1");
    expect(init.headers.get("x-actor-version")).toBe("3");
    expect(init.headers.get("x-api-key")).toBe("secret-key");
    expect(init.headers.get("content-type")).toBe("application/json");
  });

  it("turns API error bodies into ApiError", async () => {
    const client = createApiClient({
      baseUrl: "http://api.test",
      fetcher: async () => json({ error: { code: "not_found", message: "No profile with id x" } }, 404),
    });
    await expect(client.get("/profiles/x", { schema: z.unknown() })).rejects.toMatchObject({
      status: 404,
      code: "not_found",
      message: "No profile with id x",
    });
  });

  it("rejects responses that don't match the schema", async () => {
    const client = createApiClient({ baseUrl: "http://api.test", fetcher: async () => json({ data: { id: 42 } }) });
    const error = await client.get("/x", { schema: z.object({ data: z.object({ id: z.string() }) }) }).catch((caught: unknown) => caught);
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 502, code: "invalid_response" });
  });

  it("reports an unreachable API clearly", async () => {
    const client = createApiClient({
      baseUrl: "http://api.test",
      fetcher: async () => {
        throw new TypeError("fetch failed");
      },
    });
    await expect(client.get("/x", { schema: z.unknown() })).rejects.toMatchObject({ status: 503, code: "unreachable" });
  });
});

describe("token redaction", () => {
  const token = "N0tA-Real_Token-But-Long-Enough-1234567890ab";

  it("hides link tokens in paths but keeps the rest readable", () => {
    expect(redactPath(`/api/v1/auth/tokens/${token}`)).toBe("/api/v1/auth/tokens/***");
    expect(redactPath(`/invite/${token}`)).toBe("/invite/***");
    expect(redactPath(`/reset-password/${token}`)).toBe("/reset-password/***");
    expect(redactPath("/api/v1/auth/invite/accept")).toBe("/api/v1/auth/invite/accept");
    expect(redactPath("/api/v1/users/u-1/invite/resend")).toBe("/api/v1/users/u-1/invite/resend");
    expect(redactPath("/api/v1/profiles/p-1")).toBe("/api/v1/profiles/p-1");
  });

  it("keeps tokens out of timeout and bad-response errors", async () => {
    const timeout = createApiClient({
      baseUrl: "http://api.test",
      fetcher: async () => {
        throw new DOMException("timed out", "TimeoutError");
      },
    });
    const slow = await timeout.get(`/auth/tokens/${token}`, { schema: z.unknown() }).catch((caught: Error) => caught);
    expect(slow).toMatchObject({ code: "timeout", message: "The API did not respond in time (/auth/tokens/***)" });

    const odd = createApiClient({ baseUrl: "http://api.test", fetcher: async () => json({ data: 42 }) });
    const invalid = await odd.get(`/auth/tokens/${token}`, { schema: z.object({ data: z.string() }) }).catch((caught: Error) => caught);
    expect(invalid).toMatchObject({ code: "invalid_response", message: "Unexpected response from /auth/tokens/***" });
  });

  it("keeps tokens out of the slow-request log", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const client = createApiClient({ baseUrl: "http://api.test", fetcher: async () => json({ data: null }) });
    const logger = slowRequestLogger(-1);
    client.interceptors.request.use(logger.request);
    client.interceptors.response.use(logger.response);
    await client.get(`/auth/tokens/${token}`, { schema: z.unknown() });
    expect(warn).toHaveBeenCalledOnce();
    expect(warn.mock.calls[0][0]).toMatch(/^\[api\] \/auth\/tokens\/\*\*\* took \d+ms \(200\)$/);
    expect(String(warn.mock.calls[0][0])).not.toContain(token);
    warn.mockRestore();
  });
});
