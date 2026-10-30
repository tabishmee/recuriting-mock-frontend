import type { MatchStatus, SearchBox } from "@/lib/types";

/** Three-valued result: a rule can pass, fail, or be undecidable because data is missing. */
export type Outcome = "pass" | "fail" | "missing";

export type EvaluationContext = {
  searchBoxes: Record<string, SearchBox>;
  /** Minimum share of Preferred criteria (0–100) a profile needs for Strong Match. */
  threshold: number;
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
  preferredMet: number;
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
};
