import { DEFAULT_ADMIN } from "@/config/auth";
import { FIELD_LIBRARY } from "@/config/field-library";
import { hashPasswordSync } from "@/lib/auth/password";
import type {
  Campaign,
  DripSequence,
  EmailTemplate,
  FieldDefinition,
  FilterPreset,
  GeneralSettings,
  Profile,
  QuestionSet,
  ResultOverride,
  Run,
  SearchBox,
  User,
} from "@/lib/types";
import { CAMPAIGNS } from "./campaigns";
import { FILTER_PRESETS } from "./filter-presets";
import { DRIP_SEQUENCES, EMAIL_TEMPLATES, QUESTION_SETS } from "./content";
import { GENERAL_SETTINGS, SEARCH_BOXES, USERS } from "./fixtures";
import { generateProfiles } from "./profiles";
import { generateRuns } from "./runs";

/** Password hash and flags for one user. Never sent to the browser. */
export type Credential = {
  hash: string;
  /** Temporary password: the user must choose a new one after signing in. */
  mustChange: boolean;
  /** Still using the default admin password from config/auth.ts. */
  usesDefaultPassword: boolean;
};

/** In-memory stand-in for the PostgreSQL database. */
export type MockDatabase = {
  profiles: Profile[];
  profilesById: Map<string, Profile>;
  campaigns: Campaign[];
  filterPresets: FilterPreset[];
  searchBoxes: SearchBox[];
  emailTemplates: EmailTemplate[];
  questionSets: QuestionSet[];
  dripSequences: DripSequence[];
  runs: Run[];
  /** Manual status overrides, keyed by campaign id then profile id. */
  resultOverrides: Record<string, Record<string, ResultOverride>>;
  users: User[];
  /** Keyed by user id. Users without an entry can't sign in yet. */
  credentials: Record<string, Credential>;
  settings: GeneralSettings;
  fields: FieldDefinition[];
};

function createDatabase(): MockDatabase {
  const profiles = generateProfiles();
  return {
    profiles,
    profilesById: new Map(profiles.map((profile) => [profile.id, profile])),
    campaigns: structuredClone(CAMPAIGNS),
    filterPresets: structuredClone(FILTER_PRESETS),
    searchBoxes: structuredClone(SEARCH_BOXES),
    emailTemplates: structuredClone(EMAIL_TEMPLATES),
    questionSets: structuredClone(QUESTION_SETS),
    dripSequences: structuredClone(DRIP_SEQUENCES),
    runs: generateRuns(profiles),
    resultOverrides: {},
    users: [
      { id: DEFAULT_ADMIN.id, name: DEFAULT_ADMIN.name, email: DEFAULT_ADMIN.email, role: "admin", status: "active", lastActiveAt: null },
      ...structuredClone(USERS),
    ],
    credentials: {
      [DEFAULT_ADMIN.id]: { hash: hashPasswordSync(DEFAULT_ADMIN.password), mustChange: false, usesDefaultPassword: true },
    },
    settings: { ...GENERAL_SETTINGS },
    fields: structuredClone(FIELD_LIBRARY),
  };
}

/** Bump when MockDatabase's shape changes, so a running dev server rebuilds instead of crashing. */
const STORE_VERSION = 2;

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
