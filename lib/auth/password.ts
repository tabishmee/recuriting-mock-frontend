import { randomBytes, randomInt, scrypt, scryptSync, timingSafeEqual, type BinaryLike } from "node:crypto";
import { TEMPORARY_PASSWORD_LENGTH } from "@/config/auth";

/**
 * Password hashing with scrypt (built into Node, no native add-ons).
 * Stored format: `scrypt:<salt>:<hash>`, both base64url.
 */

const KEY_LENGTH = 64;
const SCHEME = "scrypt";

function scryptAsync(password: BinaryLike, salt: BinaryLike, length: number): Promise<Buffer> {
  return new Promise((resolve, reject) =>
    scrypt(password, salt, length, (error, key) => (error ? reject(error) : resolve(key))),
  );
}

const encode = (salt: Buffer, hash: Buffer) => `${SCHEME}:${salt.toString("base64url")}:${hash.toString("base64url")}`;

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  return encode(salt, await scryptAsync(password, salt, KEY_LENGTH));
}

/** Synchronous variant, only for seeding the store at start-up. */
export function hashPasswordSync(password: string): string {
  const salt = randomBytes(16);
  return encode(salt, scryptSync(password, salt, KEY_LENGTH));
}

/** Constant-time comparison against a stored hash. Unknown formats never match. */
export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [scheme, salt, hash] = stored.split(":");
  if (scheme !== SCHEME || !salt || !hash) return false;
  const expected = Buffer.from(hash, "base64url");
  const actual = await scryptAsync(password, Buffer.from(salt, "base64url"), expected.length);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

// No look-alike characters (0/O, 1/l/I) so passwords are easy to read out.
const SETS = ["ABCDEFGHJKLMNPQRSTUVWXYZ", "abcdefghijkmnpqrstuvwxyz", "23456789", "@#$%&*!?"];

/** Random password with at least one upper, lower, digit and symbol. */
export function generateTemporaryPassword(length = TEMPORARY_PASSWORD_LENGTH): string {
  const all = SETS.join("");
  const pick = (chars: string) => chars[randomInt(chars.length)];
  const characters = [...SETS.map(pick), ...Array.from({ length: length - SETS.length }, () => pick(all))];
  for (let index = characters.length - 1; index > 0; index -= 1) {
    const swap = randomInt(index + 1);
    [characters[index], characters[swap]] = [characters[swap], characters[index]];
  }
  return characters.join("");
}
