"use server";

import { z } from "zod";
import { authorize } from "@/lib/auth/current-user";
import { getProfileColumnOptions } from "@/lib/data/profiles";
import type { ActionResult, ColumnOptions } from "@/lib/types";
import { fail, ok, parseInput } from "./helpers";

const optionsInput = z.object({ key: z.string().min(1).max(80), search: z.string().trim().max(100).optional() });

/** Values for one column in the advanced filter panel, fetched on demand. */
export async function loadProfileColumnOptionsAction(input: z.input<typeof optionsInput>): Promise<ActionResult<ColumnOptions>> {
  const parsed = parseInput(optionsInput, input);
  if (!parsed.success) return fail(parsed.error);
  const auth = await authorize();
  if (!auth.ok) return auth;
  try {
    return ok(await getProfileColumnOptions(parsed.data.key, parsed.data.search || undefined));
  } catch {
    return fail("Couldn't load the values for this column. Try again.");
  }
}
