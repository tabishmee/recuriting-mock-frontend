import { describeCriteriaText, type DescribeContext } from "@/lib/matching/describe";
import { Badge } from "@/components/ui/badge";
import type { CriteriaNode } from "@/lib/types";
import { cn } from "@/lib/utils/cn";

/** Read-only nested view of a criteria tree. */
export function CriteriaReadonly({ node, context, depth = 1 }: { node: CriteriaNode; context: DescribeContext; depth?: number }) {
  if (node.kind === "rule") {
    return (
      <div className="flex items-center justify-between gap-3 rounded-lg border border-border bg-surface px-3 py-2.5">
        <span className="text-sm text-ink">{describeCriteriaText({ ...node, importance: "required" }, context)}</span>
        <Badge tone={node.importance === "required" ? "neutral" : "possible"}>
          {node.importance === "required" ? "Required" : "Preferred"}
        </Badge>
      </div>
    );
  }
  return (
    <div className={cn("flex flex-col gap-2", depth > 1 && "rounded-lg border border-dashed border-border-strong bg-surface-muted p-3")}>
      <p className="text-xs text-ink-muted">
        <span className="rounded bg-surface-sunken px-1.5 py-0.5 font-semibold text-ink">{node.combinator.toUpperCase()}</span>{" "}
        {node.combinator === "and" ? "every condition must hold" : "any condition can hold"}
      </p>
      {node.children.map((child) => (
        <CriteriaReadonly key={child.id} node={child} context={context} depth={depth + 1} />
      ))}
    </div>
  );
}
