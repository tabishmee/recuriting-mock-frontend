/** Three-valued result: a rule can pass, fail, or be undecidable because data is missing. */
export type Outcome = "pass" | "fail" | "missing";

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
