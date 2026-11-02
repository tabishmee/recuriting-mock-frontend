import type { MatchStatus, SearchBox } from "@/lib/types";

/** Three-valued result: a rule can pass, fail, or be undecidable because data is missing. */
export type Outcome = "pass" | "fail" | "missing";

export type EvaluationContext = {
  searchBoxes: Record<string, SearchBox>;
  /** Minimum share of Preferred criteria (0–100) a profile needs for Strong Match. */
  threshold: number;
  /** Count Preferred criteria whose value is missing in the data as met. */
  includeMissing: boolean;
};

export type ProfileEvaluation = {
  status: MatchStatus;
  /** True when a Required value is missing in the data and a human should check. */
  needsReview: boolean;
  hasUsableEmail: boolean;
  /** Result of the Required-only logic tree. */
  requiredOutcome: Outcome;
  requiredMet: number;
  requiredTotal: number;
  /** Preferred criteria met, including any counted as met because the value is missing. */
  preferredMet: number;
  /** How many of `preferredMet` were missing values counted as met (Include missing fields). */
  preferredAssumed: number;
  preferredTotal: number;
  preferredPct: number;
  /** Outcome per rule id, for the per-criterion breakdown in results. */
  outcomes: Record<string, Outcome>;
};

export type MatchSummary = {
  total: number;
  strong: number;
  possible: number;
  ncq: number;
  review: number;
  /** Profiles that meet every Required criterion (regardless of email). */
  requiredPass: number;
  /** Left out because they are being recruited in another active campaign. */
  excluded: number;
};
