import { z } from "zod";
import { roleSchema } from "@/lib/schemas/settings";

/**
 * Stateless session tokens: a JSON payload signed with HMAC-SHA-256.
 * Uses only Web Crypto, so it runs in the proxy and in server code alike.
 * Format: `<base64url payload>.<base64url signature>`.
 */

export const sessionPayloadSchema = z.object({
  sub: z.string().min(1),
  role: roleSchema,
  /** True while the user still has a temporary password. */
  mustChange: z.boolean(),
  /** Expiry, in milliseconds since the epoch. */
  exp: z.number(),
});

export type SessionPayload = z.infer<typeof sessionPayloadSchema>;

const encoder = new TextEncoder();

async function importKey(secret: string) {
  return crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, [
    "sign",
    "verify",
  ]);
}

const toBase64Url = (bytes: Uint8Array) => Buffer.from(bytes).toString("base64url");
const fromBase64Url = (value: string) => new Uint8Array(Buffer.from(value, "base64url"));

export async function signSessionToken(payload: SessionPayload, secret: string): Promise<string> {
  const body = toBase64Url(encoder.encode(JSON.stringify(payload)));
  const signature = await crypto.subtle.sign("HMAC", await importKey(secret), encoder.encode(body));
  return `${body}.${toBase64Url(new Uint8Array(signature))}`;
}

/** Returns the payload when the signature is valid and it hasn't expired; otherwise null. */
export async function verifySessionToken(
  token: string,
  secret: string,
  nowMs: number = Date.now(),
): Promise<SessionPayload | null> {
  const [body, signature] = token.split(".");
  if (!body || !signature) return null;
  try {
    const valid = await crypto.subtle.verify("HMAC", await importKey(secret), fromBase64Url(signature), encoder.encode(body));
    if (!valid) return null;
    const parsed = sessionPayloadSchema.safeParse(JSON.parse(Buffer.from(body, "base64url").toString("utf8")));
    return parsed.success && parsed.data.exp > nowMs ? parsed.data : null;
  } catch {
    return null;
  }
}
