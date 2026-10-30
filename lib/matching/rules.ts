import type { CriteriaRule, Profile, SearchBox } from "@/lib/types";
import { getFieldValue, isMissing, toTextList } from "./field-value";
import type { EvaluationContext, Outcome } from "./types";

const lower = (values: string[]) => values.map((value) => value.toLowerCase());
const passIf = (condition: boolean): Outcome => (condition ? "pass" : "fail");

/** Search box: any term found in any covered field. Missing only when every field is empty. */
export function evaluateSearchBox(profile: Profile, box: SearchBox): Outcome {
  const terms = lower(box.terms);
  let anyData = false;
  for (const field of box.fields) {
    const value = getFieldValue(profile, field);
    if (isMissing(value)) continue;
    anyData = true;
    const haystack = lower(toTextList(value)).join(" | ");
    if (terms.some((term) => haystack.includes(term))) return "pass";
  }
  return anyData ? "fail" : "missing";
}

/** Counts how many profiles match a search box in each covered field, and overall. */
export function countSearchBoxMatches(profiles: Profile[], box: SearchBox) {
  const terms = lower(box.terms);
  const perField = Object.fromEntries(box.fields.map((field) => [field, 0]));
  let total = 0;
  for (const profile of profiles) {
    let matched = false;
    for (const field of box.fields) {
      const haystack = lower(toTextList(getFieldValue(profile, field))).join(" | ");
      if (haystack && terms.some((term) => haystack.includes(term))) {
        perField[field] += 1;
        matched = true;
      }
    }
    if (matched) total += 1;
  }
  return { perField, total };
}

function evaluateFieldRule(profile: Profile, rule: CriteriaRule, fieldKey: string): Outcome {
  const actual = getFieldValue(profile, fieldKey);
  if (rule.operator === "is_empty") return passIf(isMissing(actual));
  if (rule.operator === "is_not_empty") return passIf(!isMissing(actual));
  if (isMissing(actual)) return "missing";

  const { value } = rule;
  switch (value.kind) {
    case "boolean":
      return typeof actual === "boolean" ? passIf(actual === value.value) : "missing";
    case "list": {
      const actualValues = lower(toTextList(actual));
      const wanted = lower(value.values);
      if (rule.operator === "contains_any_of") {
        const text = actualValues.join(" ");
        return passIf(wanted.some((term) => text.includes(term)));
      }
      const intersects = wanted.some((item) => actualValues.includes(item));
      return passIf(rule.operator === "is_none_of" ? !intersects : intersects);
    }
    case "number":
      if (typeof actual !== "number" || value.value === null) return "missing";
      return passIf(rule.operator === "gte" ? actual >= value.value : actual <= value.value);
    case "date":
      if (typeof actual !== "string") return "missing";
      return passIf(rule.operator === "before" ? actual < value.value : actual > value.value);
    case "none":
      return "fail";
  }
}

/** Evaluates one rule against one profile. */
export function evaluateRule(profile: Profile, rule: CriteriaRule, context: EvaluationContext): Outcome {
  if (rule.source.type === "field") return evaluateFieldRule(profile, rule, rule.source.fieldKey);

  const box = context.searchBoxes[rule.source.searchBoxId];
  if (!box) return "missing";
  const outcome = evaluateSearchBox(profile, box);
  if (rule.operator === "not_matches" && outcome !== "missing") {
    return outcome === "pass" ? "fail" : "pass";
  }
  return outcome;
}
