import { z } from "zod";

const ipSchema = z.union([z.ipv4(), z.ipv6()]);

/**
 * The client address for the backend's rate limits, read only from the header our own reverse proxy sets
 * (env TRUSTED_IP_HEADER, e.g. `x-real-ip` behind nginx). Browsers can send any header, so without it no IP is sent.
 */
export function clientIpFrom(headers: Headers, trustedHeader: string | undefined = process.env.TRUSTED_IP_HEADER): string | undefined {
  const name = trustedHeader?.trim().toLowerCase();
  if (!name || !/^[a-z0-9-]+$/.test(name)) return undefined;
  const value = headers.get(name);
  // Every proxy appends to x-forwarded-for, so only the last hop (added by ours) can be trusted.
  const ip = (name === "x-forwarded-for" ? value?.split(",").at(-1) : value)?.trim();
  return ip && ipSchema.safeParse(ip).success ? ip : undefined;
}
