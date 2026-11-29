"use server";

import { z } from "zod";
import { authorize } from "@/lib/auth/current-user";
import { deleteSearchBox, saveSearchBox, testSearchBox } from "@/lib/data/search-boxes";
import { searchBoxFormSchema } from "@/lib/schemas/search-box";
import type { ActionResult, SearchBox, SearchBoxFormValues } from "@/lib/types";
import { callApi, fail, invalidateAll, ok, parseInput } from "./helpers";

export async function saveSearchBoxAction(values: SearchBoxFormValues, id?: string): Promise<ActionResult<SearchBox>> {
  const parsed = parseInput(searchBoxFormSchema, values);
  if (!parsed.success) return fail(parsed.error);
  const auth = await authorize("searchBoxes.manage");
  if (!auth.ok) return auth;
  const result = await callApi(() => saveSearchBox(parsed.data, id));
  if (result.ok) invalidateAll();
  return result;
}

export async function deleteSearchBoxAction(id: string): Promise<ActionResult> {
  const parsed = parseInput(z.string().min(1).max(64), id);
  if (!parsed.success) return fail(parsed.error);
  const auth = await authorize("searchBoxes.manage");
  if (!auth.ok) return auth;
  const result = await callApi(() => deleteSearchBox(parsed.data));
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
  // A test only reads, so any signed-in person may run one.
  const auth = await authorize();
  if (!auth.ok) return auth;
  return callApi(() => testSearchBox(parsed.data));
}
