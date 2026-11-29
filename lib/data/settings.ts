import { cache } from "react";
import type { z } from "zod";
import { criteriaApi, settingsApi } from "@/lib/api/campaigns";
import { ApiError } from "@/lib/api/client";
import type { emailAccountSchema } from "@/lib/schemas/settings";
import type { FieldDefinition, GeneralSettings } from "@/lib/types";
import { live } from "./live";

/** Fetched once per request: several parts of a page read the default threshold. */
export const getGeneralSettings = cache(async (): Promise<GeneralSettings> => live(() => settingsApi.general()));

export type EmailAccount = z.infer<typeof emailAccountSchema>;

/** The sending address and Brevo usage; null when the API can't answer (the card then says so). */
export async function getEmailAccount(): Promise<EmailAccount | null> {
  try {
    return await live(() => settingsApi.email());
  } catch (error) {
    if (error instanceof ApiError) return null;
    throw error;
  }
}

export async function updateGeneralSettings(values: GeneralSettings, updatedBy: string): Promise<GeneralSettings> {
  return settingsApi.saveGeneral(values, updatedBy);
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
