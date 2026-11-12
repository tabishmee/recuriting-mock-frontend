"use server";

import { z } from "zod";
import { deleteSearchBox, saveSearchBox, testSearchBox } from "@/lib/data/search-boxes";
import { searchBoxFormSchema } from "@/lib/schemas/search-box";
import type { ActionResult, SearchBox, SearchBoxFormValues } from "@/lib/types";
import { callApi, fail, invalidateAll, ok, parseInput } from "./helpers";

export async function saveSearchBoxAction(values: SearchBoxFormValues, id?: string): Promise<ActionResult<SearchBox>> {
  const parsed = parseInput(searchBoxFormSchema, values);
  if (!parsed.success) return fail(parsed.error);
  const result = await callApi(() => saveSearchBox(parsed.data, id));
  if (result.ok) invalidateAll();
  return result;
}

export async function deleteSearchBoxAction(id: string): Promise<ActionResult> {
  const result = await callApi(() => deleteSearchBox(id));
  if (!result.ok) return result;
  if (result.data.length) {
    return fail(`Still used by ${result.data.map((campaign) => campaign.name).join(", ")}. Remove it there first.`);
  }
  invalidateAll();
  return ok(undefined);
}

const testSchema = searchBoxFormSchema.pick({ terms: true, fields: true });

export async function testSearchBoxAction(
  values: z.input<typeof testSchema>,
): Promise<ActionResult<Awaited<ReturnType<typeof testSearchBox>>>> {
  const parsed = parseInput(testSchema, values);
  if (!parsed.success) return fail(parsed.error);
  return callApi(() => testSearchBox(parsed.data));
}
