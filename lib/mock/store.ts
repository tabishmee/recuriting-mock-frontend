import { DEFAULT_ADMIN } from "@/config/auth";
import { hashPasswordSync } from "@/lib/auth/password";
import type { DripSequence, EmailTemplate, QuestionSet, User } from "@/lib/types";
import { DRIP_SEQUENCES, EMAIL_TEMPLATES, QUESTION_SETS } from "./content";
import { USERS } from "./fixtures";

/** Password hash and flags for one user. Never sent to the browser. */
export type Credential = {
  hash: string;
  /** Temporary password: the user must choose a new one after signing in. */
  mustChange: boolean;
  /** Still using the default admin password from config/auth.ts. */
  usesDefaultPassword: boolean;
};

/**
 * In-memory store for what the dashboard still owns: people, sign-in and campaign content.
 * Profiles, campaigns, criteria and settings live in the API's database.
 */
export type MockDatabase = {
  emailTemplates: EmailTemplate[];
  questionSets: QuestionSet[];
  dripSequences: DripSequence[];
  users: User[];
  /** Keyed by user id. Users without an entry can't sign in yet. */
  credentials: Record<string, Credential>;
};

function createDatabase(): MockDatabase {
  return {
    emailTemplates: structuredClone(EMAIL_TEMPLATES),
    questionSets: structuredClone(QUESTION_SETS),
    dripSequences: structuredClone(DRIP_SEQUENCES),
    users: [
      { id: DEFAULT_ADMIN.id, name: DEFAULT_ADMIN.name, email: DEFAULT_ADMIN.email, role: "admin", status: "active", lastActiveAt: null },
      ...structuredClone(USERS),
    ],
    credentials: {
      [DEFAULT_ADMIN.id]: { hash: hashPasswordSync(DEFAULT_ADMIN.password), mustChange: false, usesDefaultPassword: true },
    },
  };
}

/** Bump when MockDatabase's shape changes, so a running dev server rebuilds instead of crashing. */
const STORE_VERSION = 3;

// Kept on globalThis so dev hot-reloads don't wipe edits made in the session.
const globalStore = globalThis as typeof globalThis & { __pgMockDb?: { version: number; db: MockDatabase } };

export function getMockDatabase(): MockDatabase {
  if (globalStore.__pgMockDb?.version !== STORE_VERSION) {
    globalStore.__pgMockDb = { version: STORE_VERSION, db: createDatabase() };
  }
  return globalStore.__pgMockDb.db;
}

let idCounter = 0;
/** Deterministic-enough ids for records created during a session. */
export function createMockId(prefix: string): string {
  idCounter += 1;
  return `${prefix}-${Date.now().toString(36)}${idCounter}`;
}
