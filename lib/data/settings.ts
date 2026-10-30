import { CURRENT_USER_ID } from "@/lib/mock/fixtures";
import { createMockId } from "@/lib/mock/store";
import type { FieldDefinition, GeneralSettings, InviteUserValues, Role, User } from "@/lib/types";
import { readDb, writeDb } from "./db";

export async function getGeneralSettings(): Promise<GeneralSettings> {
  return readDb((db) => db.settings);
}

export async function updateGeneralSettings(values: GeneralSettings): Promise<GeneralSettings> {
  return writeDb((db) => {
    db.settings = { ...values };
    return db.settings;
  });
}

/** The signed-in user. Mocked until Zoho/Google sign-in is wired up. */
export async function getCurrentUser(): Promise<User> {
  return readDb((db) => {
    const user = db.users.find((candidate) => candidate.id === CURRENT_USER_ID);
    if (!user) throw new Error("Current user is missing from the user list.");
    return user;
  });
}

export async function listUsers(): Promise<User[]> {
  return readDb((db) => db.users);
}

/** Fails with a message when the email is already on the team. */
export async function inviteUser(values: InviteUserValues): Promise<User | string> {
  return writeDb((db) => {
    const email = values.email.toLowerCase();
    if (db.users.some((user) => user.email.toLowerCase() === email)) return `${values.email} is already on the team.`;
    const user: User = { id: createMockId("u"), ...values, email, status: "invited", lastActiveAt: null };
    db.users = [...db.users, user];
    return user;
  });
}

/** Changes a role, refusing to remove the last admin. */
export async function updateUserRole(userId: string, role: Role): Promise<string | null> {
  return writeDb((db) => {
    const admins = db.users.filter((user) => user.role === "admin");
    if (role !== "admin" && admins.length === 1 && admins[0].id === userId) {
      return "The team needs at least one admin.";
    }
    db.users = db.users.map((user) => (user.id === userId ? { ...user, role } : user));
    return null;
  });
}

export async function getFieldLibrary(): Promise<FieldDefinition[]> {
  return readDb((db) => db.fields);
}

/** Only fields marked as filterable are offered in filters and the criteria builder. */
export async function getFilterableFields(): Promise<FieldDefinition[]> {
  return readDb((db) => db.fields.filter((field) => field.filterable));
}

export async function setFieldFilterable(key: string, filterable: boolean): Promise<void> {
  await writeDb((db) => {
    db.fields = db.fields.map((field) => (field.key === key ? { ...field, filterable } : field));
  });
}
