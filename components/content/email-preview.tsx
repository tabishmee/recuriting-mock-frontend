import { renderMergeHtml, renderMergeText } from "@/lib/utils/merge-fields";
import { cn } from "@/lib/utils/cn";

/**
 * Renders an email with sample merge values. The body HTML comes from our own
 * editor/seed data (schema-constrained), and inserted values are escaped.
 */
export function EmailPreview({ subject, bodyHtml, className }: { subject: string; bodyHtml: string; className?: string }) {
  return (
    <div className={cn("overflow-hidden rounded-lg border border-border bg-surface", className)}>
      <div className="border-b border-border bg-surface-muted px-4 py-3">
        <p className="text-xs text-ink-muted">Subject</p>
        <p className="text-sm font-medium text-ink">{renderMergeText(subject) || "No subject yet"}</p>
      </div>
      <div
        className="px-4 py-4 text-sm leading-relaxed text-ink [&_li]:ml-5 [&_mark]:rounded [&_mark]:bg-accent-soft [&_mark]:px-0.5 [&_mark]:text-accent [&_ol]:list-decimal [&_p]:mb-3 [&_ul]:mb-3 [&_ul]:list-disc"
        dangerouslySetInnerHTML={{ __html: renderMergeHtml(bodyHtml) }}
      />
    </div>
  );
}
