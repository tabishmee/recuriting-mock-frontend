import { cache } from "react";
import { searchBoxesApi } from "@/lib/api/campaigns";
import type { SearchBox, SearchBoxFormValues } from "@/lib/types";
import { live } from "./live";

export type SearchBoxUsage = { id: string; name: string };

/** Fetched once per request: the wizard, results and presets all need it. */
export const listSearchBoxes = cache(async (): Promise<SearchBox[]> => live(() => searchBoxesApi.list()));

/** Campaigns whose criteria reference each search box. */
export async function getSearchBoxUsage(): Promise<Record<string, SearchBoxUsage[]>> {
  return live(() => searchBoxesApi.usage());
}

export async function saveSearchBox(values: SearchBoxFormValues, id?: string): Promise<SearchBox> {
  return id ? searchBoxesApi.update(id, values) : searchBoxesApi.create(values);
}

/** Deletes a box unless a campaign still uses it. Returns the blocking campaigns. */
export async function deleteSearchBox(id: string): Promise<SearchBoxUsage[]> {
  return (await searchBoxesApi.remove(id)).usedBy;
}

/** Test panel: matches per covered field and in total, over all profiles. */
export async function testSearchBox(values: Pick<SearchBoxFormValues, "terms" | "fields">) {
  return live(() => searchBoxesApi.test(values));
}
