import { CheckCircle2, HelpCircle, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { CampaignResultRow } from "@/lib/data/campaign-results";
import type { Outcome } from "@/lib/matching/types";
import { cn } from "@/lib/utils/cn";

const OUTCOME = {
  pass: { icon: CheckCircle2, label: "Pass", className: "text-strong" },
  fail: { icon: XCircle, label: "Fail", className: "text-danger" },
  missing: { icon: HelpCircle, label: "Missing data", className: "text-possible" },
} satisfies Record<Outcome, { icon: typeof CheckCircle2; label: string; className: string }>;

/** Per-criterion breakdown shown when a result row is expanded. */
export function ResultChecks({ row }: { row: CampaignResultRow }) {
  return (
    <div className="px-5 py-4 pl-14">
      <p className="mb-2 text-xs font-medium text-ink-muted">How {row.company} scored on each criterion</p>
      <ul className="grid grid-cols-1 gap-1.5 md:grid-cols-2">
        {row.checks.map((check) => {
          const outcome = OUTCOME[check.outcome];
          const Icon = outcome.icon;
          return (
            <li key={check.ruleId} className="flex items-start gap-2 rounded-md bg-surface px-3 py-2 text-sm shadow-card">
              <Icon aria-hidden className={cn("mt-0.5 size-4 shrink-0", outcome.className)} />
              <span className="min-w-0 flex-1 text-ink">{check.label}</span>
              <span className="sr-only">{outcome.label}</span>
              <Badge tone={check.importance === "required" ? "neutral" : "outline"}>
                {check.importance === "required" ? "Required" : "Preferred"}
              </Badge>
            </li>
          );
        })}
      </ul>
      {!row.hasUsableEmail ? (
        <p className="mt-3 text-xs font-medium text-danger">
          No usable email on file, so this profile can&apos;t be contacted and is Not Currently Qualified.
        </p>
      ) : null}
    </div>
  );
}
