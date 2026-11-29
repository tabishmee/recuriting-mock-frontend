import "server-only";
import { z } from "zod";
import { dataSchema, paginatedSchema } from "@/lib/schemas/profile-api";
import {
  authTokenSchema,
  inviteDeliverySchema,
  signedInSchema,
  userCountsSchema,
  userEventSchema,
  userOptionSchema,
  userSchema,
} from "@/lib/schemas/users";
import type { AvatarColor, Role, UserStatus } from "@/lib/types";
import { api } from "./server";

/** The signed-in person making the call; the API checks they are active and the version still matches. */
export type SessionActor = { id: string; version: number };

export type UserListQuery = { search?: string; role?: Role; status?: UserStatus; page: number; pageSize: number };

const id = encodeURIComponent;
const nothing = z.undefined();
const user = dataSchema(userSchema);
const delivery = dataSchema(inviteDeliverySchema);
const signedIn = dataSchema(signedInSchema);
const version = dataSchema(z.object({ sessionVersion: z.number().int() }));
const done = dataSchema(z.object({ ok: z.literal(true) }));
const events = dataSchema(z.array(userEventSchema));
// A page of history; `nextBefore` is the cursor for the next (older) page, or null at the end.
const eventsPage = z.object({ data: z.array(userEventSchema), nextBefore: z.string().nullable().optional().default(null) });

export type ActivityKind = "all" | "sign_ins";
export type ActivityPageQuery = { kind: ActivityKind; before?: string; limit: number };
const userPage = paginatedSchema(userSchema).extend({ counts: userCountsSchema });

const as = (actor: SessionActor) => ({ "x-actor-id": actor.id, "x-actor-version": String(actor.version) });

/** Sign-in, sessions, invite and reset links, and the signed-in person's own account. */
export const authApi = {
  signIn: async (body: { email: string; password: string; ip?: string }) => (await api.post("/auth/sign-in", { schema: signedIn, body })).data,

  session: async (userId: string, sessionVersion: number) =>
    (await api.get("/auth/session", { schema: user, query: { userId, version: sessionVersion } })).data,

  token: async (token: string, purpose: "invite" | "reset") =>
    (await api.get(`/auth/tokens/${id(token)}`, { schema: dataSchema(authTokenSchema), query: { purpose } })).data,

  acceptInvite: async (body: { token: string; password: string }) => (await api.post("/auth/invite/accept", { schema: signedIn, body })).data,

  forgotPassword: async (body: { email: string; ip?: string }) => (await api.post("/auth/password/forgot", { schema: done, body })).data,

  resetPassword: async (body: { token: string; password: string }) => (await api.post("/auth/password/reset", { schema: done, body })).data,

  changePassword: async (actor: SessionActor, body: { currentPassword: string; newPassword: string }) =>
    (await api.post("/auth/password/change", { schema: version, body, headers: as(actor) })).data,

  updateProfile: async (actor: SessionActor, body: { name?: string; avatarColor?: AvatarColor }) =>
    (await api.patch("/auth/profile", { schema: user, body, headers: as(actor) })).data,

  signOutEverywhere: async (actor: SessionActor) =>
    (await api.post("/auth/sign-out-everywhere", { schema: version, body: {}, headers: as(actor) })).data,

  activity: async (actor: SessionActor, limit = 20) =>
    (await api.get("/auth/activity", { schema: events, query: { limit }, headers: as(actor) })).data,

  activityPage: async (actor: SessionActor, { kind, before, limit }: ActivityPageQuery) =>
    api.get("/auth/activity", { schema: eventsPage, query: { kind, before, limit }, headers: as(actor) }),
};

/** The team: the full list and every change are admin-only; `options` (owner pickers and names) is open to everyone signed in. */
export const usersApi = {
  list: (actor: SessionActor, query: UserListQuery) => api.get("/users", { schema: userPage, query, headers: as(actor) }),

  options: async (actor: SessionActor) =>
    (await api.get("/users/options", { schema: dataSchema(z.array(userOptionSchema)), headers: as(actor) })).data,

  invite: async (actor: SessionActor, body: { name: string; email: string; role: Role }) =>
    (await api.post("/users/invite", { schema: delivery, body, headers: as(actor) })).data,

  resendInvite: async (actor: SessionActor, userId: string) =>
    (await api.post(`/users/${id(userId)}/invite/resend`, { schema: delivery, body: {}, headers: as(actor) })).data,

  update: async (actor: SessionActor, userId: string, body: { role?: Role; name?: string }) =>
    (await api.patch(`/users/${id(userId)}`, { schema: user, body, headers: as(actor) })).data,

  revoke: async (actor: SessionActor, userId: string) =>
    (await api.post(`/users/${id(userId)}/revoke`, { schema: user, body: {}, headers: as(actor) })).data,

  restore: async (actor: SessionActor, userId: string) =>
    (await api.post(`/users/${id(userId)}/restore`, { schema: user, body: {}, headers: as(actor) })).data,

  cancelInvite: (actor: SessionActor, userId: string) => api.delete(`/users/${id(userId)}`, { schema: nothing, headers: as(actor) }),

  activity: async (actor: SessionActor, userId: string, limit = 30) =>
    (await api.get(`/users/${id(userId)}/activity`, { schema: events, query: { limit }, headers: as(actor) })).data,
};
