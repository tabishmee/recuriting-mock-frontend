import { revalidatePath } from "next/cache";
import type { z } from "zod";
import { ApiError } from "@/lib/api/client";
import type { ActionResult, User } from "@/lib/types";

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

/** Problems the user can act on (a rejected value, a record that is gone, the server being unreachable) become a message; anything else is a real error. */
export function apiFailure(error: unknown): ActionResult<never> {
  if (!(error instanceof ApiError)) throw error;
  if (error.status === 503 || error.status === 504) return fail("The server didn't respond. Try again in a moment.");
  if (error.status >= 400 && error.status < 500) return fail(error.message);
  throw error;
}

/** Runs a write against the API; failures go through `apiFailure`. */
export async function callApi<T>(write: () => Promise<T>): Promise<ActionResult<T>> {
  try {
    return ok(await write());
  } catch (error) {
    return apiFailure(error);
  }
}

/** The signed-in user as the API records it. */
export const asActor = ({ id, name }: Pick<User, "id" | "name">) => ({ id, name });

/**
 * Data is request-time everywhere, so after a write we only need to drop the
 * client router cache. Counts change across many pages, hence the whole tree.
 */
export function invalidateAll() {
  revalidatePath("/", "layout");
}
