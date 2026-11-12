import type { User } from "@/lib/types";

export const USERS: User[] = [
  { id: "u-ava", name: "Ava Thompson", email: "ava.thompson@example.com", role: "admin", status: "active", lastActiveAt: "2026-10-28T08:55:00.000Z" },
  { id: "u-marcus", name: "Marcus Reed", email: "marcus.reed@example.com", role: "recruiter", status: "active", lastActiveAt: "2026-10-28T07:40:00.000Z" },
  { id: "u-priya", name: "Priya Nair", email: "priya.nair@example.com", role: "recruiter", status: "active", lastActiveAt: "2026-10-27T17:12:00.000Z" },
  { id: "u-jordan", name: "Jordan Ellis", email: "jordan.ellis@example.com", role: "recruiter", status: "active", lastActiveAt: "2026-10-26T13:30:00.000Z" },
  { id: "u-sam", name: "Sam Okafor", email: "sam.okafor@example.com", role: "viewer", status: "active", lastActiveAt: "2026-10-21T09:02:00.000Z" },
  { id: "u-lee", name: "Lee Park", email: "lee.park@example.com", role: "viewer", status: "invited", lastActiveAt: null },
];
