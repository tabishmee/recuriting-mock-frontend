import { AlertTriangle } from "lucide-react";
import { DATA_ISSUES } from "@/config/constants";
import { Badge } from "@/components/ui/badge";
import type { DataIssue } from "@/lib/types";

/**
 * Data-quality flags in one chip: the issue itself when there is one, otherwise
 * a count. The full list is in the tooltip so rows stay a single line.
 */
export function DataIssueChips({ issues }: { issues: DataIssue[] }) {
  if (!issues.length) return <span className="text-xs text-ink-subtle">—</span>;
  const labels = issues.map((issue) => DATA_ISSUES[issue]);
  return (
    <Badge tone="danger" title={labels.join(", ")}>
      <AlertTriangle aria-hidden />
      {issues.length === 1 ? labels[0] : `${issues.length} issues`}
    </Badge>
  );
}
