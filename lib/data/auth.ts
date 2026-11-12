import { generateTemporaryPassword, hashPassword, verifyPassword } from "@/lib/auth/password";
import type { User } from "@/lib/types";
import { realNow } from "@/lib/utils/clock";
import { readDb, writeDb } from "./db";

/** Credential repository. Hashes stay inside the data layer; callers only get users and flags. */

export type CredentialState = { mustChange: boolean; usesDefaultPassword: boolean };

export async function findUserByEmail(email: string): Promise<User | null> {
  const needle = email.trim().toLowerCase();
  return readDb((db) => db.users.find((user) => user.email.toLowerCase() === needle) ?? null);
}

export async function findUserById(id: string): Promise<User | null> {
  return readDb((db) => db.users.find((user) => user.id === id) ?? null);
}

export async function getCredentialState(userId: string): Promise<CredentialState | null> {
  return readDb((db) => {
    const credential = db.credentials[userId];
    return credential ? { mustChange: credential.mustChange, usesDefaultPassword: credential.usesDefaultPassword } : null;
  });
}

/** Sign-in state for every user that has a password, keyed by user id. */
export async function listCredentialStates(): Promise<Record<string, CredentialState>> {
  return readDb((db) =>
    Object.fromEntries(
      Object.entries(db.credentials).map(([userId, { mustChange, usesDefaultPassword }]) => [
        userId,
        { mustChange, usesDefaultPassword },
      ]),
    ),
  );
}

/** Checks a password. On success marks the user active and returns them with their credential flags. */
export async function authenticate(
  email: string,
  password: string,
): Promise<{ user: User; credential: CredentialState } | null> {
  const user = await findUserByEmail(email);
  const stored = user ? await readDb((db) => db.credentials[user.id]) : undefined;
  if (!user || !stored || !(await verifyPassword(password, stored.hash))) return null;

  const signedIn = await writeDb((db) => {
    const updated: User = { ...user, status: "active", lastActiveAt: realNow().toISOString() };
    db.users = db.users.map((candidate) => (candidate.id === user.id ? updated : candidate));
    return updated;
  });
  return { user: signedIn, credential: { mustChange: stored.mustChange, usesDefaultPassword: stored.usesDefaultPassword } };
}

/** Changes a user's own password after confirming the current one. Returns an error message or null. */
export async function changePassword(userId: string, currentPassword: string, newPassword: string): Promise<string | null> {
  const stored = await readDb((db) => db.credentials[userId]);
  if (!stored || !(await verifyPassword(currentPassword, stored.hash))) return "Your current password is incorrect.";
  const hash = await hashPassword(newPassword);
  await writeDb((db) => {
    db.credentials = { ...db.credentials, [userId]: { hash, mustChange: false, usesDefaultPassword: false } };
  });
  return null;
}

/**
 * Sets a new random temporary password (for invites and admin resets) and
 * returns it once, so the admin can share it. The user must change it at sign-in.
 */
export async function issueTemporaryPassword(userId: string): Promise<string> {
  const password = generateTemporaryPassword();
  const hash = await hashPassword(password);
  await writeDb((db) => {
    db.credentials = { ...db.credentials, [userId]: { hash, mustChange: true, usesDefaultPassword: false } };
  });
  return password;
}
