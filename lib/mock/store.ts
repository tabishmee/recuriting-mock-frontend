import { FIELD_LIBRARY } from "@/config/field-library";
import type {
  Campaign,
  CriteriaTemplate,
  DripSequence,
  EmailTemplate,
  FieldDefinition,
  GeneralSettings,
  Profile,
  QuestionSet,
  ResultOverride,
  Run,
  SearchBox,
  User,
} from "@/lib/types";
import { CAMPAIGNS, CRITERIA_TEMPLATES } from "./campaigns";
import { DRIP_SEQUENCES, EMAIL_TEMPLATES, QUESTION_SETS } from "./content";
import { GENERAL_SETTINGS, SEARCH_BOXES, USERS } from "./fixtures";
import { generateProfiles } from "./profiles";
import { generateRuns } from "./runs";

/** In-memory stand-in for the PostgreSQL database. */
export type MockDatabase = {
  profiles: Profile[];
  profilesById: Map<string, Profile>;
  campaigns: Campaign[];
  criteriaTemplates: CriteriaTemplate[];
  searchBoxes: SearchBox[];
  emailTemplates: EmailTemplate[];
  questionSets: QuestionSet[];
  dripSequences: DripSequence[];
  runs: Run[];
  /** Manual status overrides, keyed by campaign id then profile id. */
  resultOverrides: Record<string, Record<string, ResultOverride>>;
  users: User[];
  settings: GeneralSettings;
  fields: FieldDefinition[];
};

function createDatabase(): MockDatabase {
  const profiles = generateProfiles();
  return {
    profiles,
    profilesById: new Map(profiles.map((profile) => [profile.id, profile])),
    campaigns: structuredClone(CAMPAIGNS),
    criteriaTemplates: structuredClone(CRITERIA_TEMPLATES),
    searchBoxes: structuredClone(SEARCH_BOXES),
    emailTemplates: structuredClone(EMAIL_TEMPLATES),
    questionSets: structuredClone(QUESTION_SETS),
    dripSequences: structuredClone(DRIP_SEQUENCES),
    runs: generateRuns(profiles),
    resultOverrides: {},
    users: structuredClone(USERS),
    settings: { ...GENERAL_SETTINGS },
    fields: structuredClone(FIELD_LIBRARY),
  };
}

// Kept on globalThis so dev hot-reloads don't wipe edits made in the session.
const globalStore = globalThis as typeof globalThis & { __pgMockDb?: MockDatabase };

export function getMockDatabase(): MockDatabase {
  globalStore.__pgMockDb ??= createDatabase();
  return globalStore.__pgMockDb;
}

let idCounter = 0;
/** Deterministic-enough ids for records created during a session. */
export function createMockId(prefix: string): string {
  idCounter += 1;
  return `${prefix}-${Date.now().toString(36)}${idCounter}`;
}
