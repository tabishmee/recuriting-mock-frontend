import { describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { ApiError, buildUrl, createApiClient } from "./client";
import { withApiKey } from "./interceptors";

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
