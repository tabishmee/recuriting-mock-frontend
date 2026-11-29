import { connection } from "next/server";
import { cache } from "react";
import type { z } from "zod";
import { ApiError } from "@/lib/api/client";
import { authApi, usersApi, type ActivityPageQuery, type UserListQuery } from "@/lib/api/users";
import { actorOf, getCurrentUser } from "@/lib/auth/current-user";
import { authTokenValueSchema } from "@/lib/schemas/auth";
import type { authTokenSchema } from "@/lib/schemas/users";
import type { Page, User, UserEvent, UserOption } from "@/lib/types";
import { live } from "./live";

export type UserCounts = { all: number; active: number; invited: number; revoked: number };

/** One page of the team, searched and filtered by the API, with per-status counts for the filter tabs. Admins only (Users & Roles). */
export async function listTeam(query: UserListQuery): Promise<Page<User> & { counts: UserCounts }> {
  const actor = actorOf(await getCurrentUser());
  const { data, meta, counts } = await live(() => usersApi.list(actor, query));
  return { rows: data, total: meta.total, page: meta.page, pageSize: meta.pageSize, counts };
}

/** How many people (matching the search and status) hold each role; one tiny request per role. */
export async function countTeamByRole(query: Omit<UserListQuery, "role" | "page" | "pageSize">) {
  const actor = actorOf(await getCurrentUser());
  const totals = await live(() =>
    Promise.all((["admin", "recruiter", "viewer"] as const).map(async (role) => [role, (await usersApi.list(actor, { ...query, role, page: 1, pageSize: 1 })).meta.total] as const)),
  );
  return Object.fromEntries(totals) as Record<User["role"], number>;
}

/** Active people, for owner pickers and owner names. Fetched once per request. */
export const listUserOptions = cache(async (): Promise<UserOption[]> => {
  const actor = actorOf(await getCurrentUser());
  return live(() => usersApi.options(actor));
});

/** The signed-in person's own recent activity. */
export async function listMyActivity(limit = 20): Promise<UserEvent[]> {
  const actor = actorOf(await getCurrentUser());
  return live(() => authApi.activity(actor, limit));
}

/** One page of the signed-in person's history, for the "view all" dialog. */
export async function listMyActivityPage(query: ActivityPageQuery): Promise<{ events: UserEvent[]; nextBefore: string | null }> {
  const actor = actorOf(await getCurrentUser());
  const page = await authApi.activityPage(actor, query);
  return { events: page.data, nextBefore: page.nextBefore };
}

/** Someone's audit log (admins, or the person themself). */
export async function listUserActivity(userId: string, limit = 30): Promise<UserEvent[]> {
  const actor = actorOf(await getCurrentUser());
  return live(() => usersApi.activity(actor, userId, limit));
}

export type AuthLink = z.infer<typeof authTokenSchema>;
export type AuthLinkCheck = { status: "valid"; link: AuthLink } | { status: "invalid" } | { status: "unavailable" };

/** Checks an invite or reset link before showing its form (public: no session involved). */
export async function checkAuthLink(token: string, purpose: AuthLink["purpose"]): Promise<AuthLinkCheck> {
  await connection();
  if (!authTokenValueSchema.safeParse(token).success) return { status: "invalid" };
  try {
    const link = await authApi.token(token, purpose);
    return link.purpose === purpose ? { status: "valid", link } : { status: "invalid" };
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
    return error.status >= 400 && error.status < 500 ? { status: "invalid" } : { status: "unavailable" };
  }
}
