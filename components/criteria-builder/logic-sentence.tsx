import { buildDescribeContext, describeCriteria, type SentenceSegment } from "@/lib/matching/describe";
import type { CriteriaGroup, FieldDefinition, SearchBox } from "@/lib/types";
import { cn } from "@/lib/utils/cn";

const SEGMENT_STYLE: Record<SentenceSegment["kind"], string> = {
  subject: "font-medium text-ink",
  operator: "text-ink-muted",
  value: "font-medium text-accent",
  combinator: "rounded bg-surface-sunken px-1 text-[11px] font-semibold tracking-wide text-ink-muted",
  paren: "text-ink-subtle",
  meta: "text-xs text-possible",
};

type LogicSentenceProps = {
  criteria: CriteriaGroup;
  fields: FieldDefinition[];
  searchBoxes: SearchBox[];
  className?: string;
};

/** Live plain-English reading of the criteria, styled by role. */
export function LogicSentence({ criteria, fields, searchBoxes, className }: LogicSentenceProps) {
  const segments = describeCriteria(criteria, buildDescribeContext(fields, searchBoxes));
  return (
    <p aria-live="polite" className={cn("text-sm leading-7", className)}>
      {segments.map((segment, index) => (
        <span key={index}>
          {index > 0 && segment.text !== ")" && segments[index - 1].text !== "(" ? " " : ""}
          <span className={SEGMENT_STYLE[segment.kind]}>{segment.text}</span>
        </span>
      ))}
    </p>
  );
}
