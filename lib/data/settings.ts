import { cache } from "react";
import { criteriaApi, settingsApi } from "@/lib/api/campaigns";
import { createMockId } from "@/lib/mock/store";
import type { FieldDefinition, GeneralSettings, InviteUserValues, Role, User } from "@/lib/types";
import { readDb, writeDb } from "./db";
import { live } from "./live";

/** Fetched once per request: several parts of a page read the default threshold. */
export const getGeneralSettings = cache(async (): Promise<GeneralSettings> => live(() => settingsApi.general()));

export async function updateGeneralSettings(values: GeneralSettings, updatedBy: string): Promise<GeneralSettings> {
  return settingsApi.saveGeneral(values, updatedBy);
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

/** Every profile field with its type and value list, built by the API from the synced data. */
export const getFieldLibrary = cache(async (): Promise<FieldDefinition[]> => live(() => criteriaApi.fields()));

/** Only fields marked as filterable are offered in the criteria builder. */
export async function getFilterableFields(): Promise<FieldDefinition[]> {
  return (await getFieldLibrary()).filter((field) => field.filterable);
}

export async function setFieldFilterable(key: string, filterable: boolean): Promise<void> {
  await criteriaApi.setFilterable(key, filterable);
}
