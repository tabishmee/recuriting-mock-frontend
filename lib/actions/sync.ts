"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getCurrentUser, requireAdmin } from "@/lib/auth/current-user";
import { ApiError } from "@/lib/api/client";
import { syncApi } from "@/lib/api/sync";
import { syncScheduleFormSchema } from "@/lib/schemas/sync-api";
import type { ActionResult, SyncRun, SyncSchedule, SyncScheduleForm } from "@/lib/types";
import { fail, ok, parseInput } from "./helpers";

const message = (error: unknown) =>
  error instanceof ApiError ? error.message : "Couldn't reach the sync service. Try again in a moment.";

const startInput = z.object({ dryRun: z.boolean() });

/** Starts a sync (or a preview) in the background. Viewers can't. */
export async function startSyncAction(input: z.input<typeof startInput>): Promise<ActionResult<SyncRun>> {
  const parsed = parseInput(startInput, input);
  if (!parsed.success) return fail(parsed.error);
  const user = await getCurrentUser();
  if (user.role === "viewer") return fail("Viewers can't start a sync.");
  try {
    const run = await syncApi.start({ dryRun: parsed.data.dryRun, triggeredBy: user.name });
    revalidatePath("/sync-logs");
    return ok(run);
  } catch (error) {
    return fail(message(error));
  }
}

/** Admin only. Saves the schedule; the API works out the next run. */
export async function saveSyncScheduleAction(values: SyncScheduleForm): Promise<ActionResult<SyncSchedule>> {
  const parsed = parseInput(syncScheduleFormSchema, values);
  if (!parsed.success) return fail(parsed.error);
  const admin = await requireAdmin();
  if (!admin) return fail("Only administrators can change the sync schedule.");
  try {
    const schedule = await syncApi.saveSchedule({ ...parsed.data, updatedBy: admin.name });
    revalidatePath("/sync-logs");
    return ok(schedule);
  } catch (error) {
    return fail(message(error));
  }
}
