import { describe, expect, it } from "vitest";
import { clientIpFrom } from "./client-ip";

const headers = (values: Record<string, string>) => new Headers(values);

describe("clientIpFrom", () => {
  it("sends no IP unless TRUSTED_IP_HEADER names the proxy's header", () => {
    const spoofed = headers({ "x-real-ip": "10.0.0.1", "x-forwarded-for": "10.0.0.2" });
    expect(clientIpFrom(spoofed, undefined)).toBeUndefined();
    expect(clientIpFrom(spoofed, "")).toBeUndefined();
    expect(clientIpFrom(spoofed, "cf-connecting-ip")).toBeUndefined();
  });

  it("reads only the configured header", () => {
    const request = headers({ "x-real-ip": "203.0.113.7", "x-forwarded-for": "198.51.100.1" });
    expect(clientIpFrom(request, "x-real-ip")).toBe("203.0.113.7");
    expect(clientIpFrom(request, " X-Real-IP ")).toBe("203.0.113.7");
    expect(clientIpFrom(headers({ "x-real-ip": "2001:db8::1" }), "x-real-ip")).toBe("2001:db8::1");
  });

  it("takes only the last x-forwarded-for hop, which our proxy added", () => {
    expect(clientIpFrom(headers({ "x-forwarded-for": "1.1.1.1, 10.0.0.9,  203.0.113.7 " }), "x-forwarded-for")).toBe("203.0.113.7");
    expect(clientIpFrom(headers({ "x-forwarded-for": "203.0.113.7, not-an-ip" }), "x-forwarded-for")).toBeUndefined();
  });

  it("drops anything that isn't an IP address", () => {
    for (const value of ["not-an-ip", "203.0.113.7:443", "[::1]", "203.0.113.7, 10.0.0.1", "999.1.1.1", "x".repeat(80)]) {
      expect(clientIpFrom(headers({ "x-real-ip": value }), "x-real-ip"), value).toBeUndefined();
    }
  });

  it("ignores a malformed header name instead of throwing", () => {
    expect(clientIpFrom(headers({ "x-real-ip": "203.0.113.7" }), "x real ip")).toBeUndefined();
  });
});
