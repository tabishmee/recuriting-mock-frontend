import { revalidatePath } from "next/cache";
import type { z } from "zod";
import type { ActionResult } from "@/lib/types";

export const ok = <T>(data: T): ActionResult<T> => ({ ok: true, data });
export const fail = (error: string): ActionResult<never> => ({ ok: false, error });

/** Validates untrusted action input with the same schema the form used. */
export function parseInput<T extends z.ZodType>(
  schema: T,
  input: unknown,
): { success: true; data: z.output<T> } | { success: false; error: string } {
  const parsed = schema.safeParse(input);
  if (parsed.success) return { success: true, data: parsed.data };
  return { success: false, error: parsed.error.issues[0]?.message ?? "The submitted data is invalid." };
}

/**
 * Data is request-time everywhere, so after a write we only need to drop the
 * client router cache. Counts change across many pages, hence the whole tree.
 */
export function invalidateAll() {
  revalidatePath("/", "layout");
}
