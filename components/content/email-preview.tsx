import { renderMergeHtml, renderMergeText } from "@/lib/utils/merge-fields";
import { cn } from "@/lib/utils/cn";

type EmailPreviewProps = {
  subject: string;
  bodyHtml: string;
  includeResponseButtons?: boolean;
  /** Name of the question set "I'm interested" leads to. */
  interestedQuestions?: string | null;
  className?: string;
};

/**
 * Renders an email with sample merge values. The body HTML comes from our own
 * editor/seed data (schema-constrained), and inserted values are escaped.
 */
export function EmailPreview({ subject, bodyHtml, includeResponseButtons = false, interestedQuestions, className }: EmailPreviewProps) {
  return (
    <div className={cn("overflow-hidden rounded-lg border border-border bg-surface", className)}>
      <div className="border-b border-border bg-surface-muted px-4 py-3">
        <p className="text-xs text-ink-muted">Subject</p>
        <p className="text-sm font-medium text-ink">{renderMergeText(subject) || "No subject yet"}</p>
      </div>
      <div className="px-4 py-4">
        <div
          className="text-sm leading-relaxed text-ink [&_li]:ml-5 [&_mark]:rounded [&_mark]:bg-accent-soft [&_mark]:px-0.5 [&_mark]:text-accent [&_ol]:list-decimal [&_p]:mb-3 [&_ul]:mb-3 [&_ul]:list-disc"
          dangerouslySetInnerHTML={{ __html: renderMergeHtml(bodyHtml) }}
        />
        {includeResponseButtons ? (
          // Mirrors the two buttons the API appends to every email.
          <div aria-label="Response buttons added to the email" className="mt-1 flex flex-wrap gap-2">
            <span className="rounded-md bg-strong px-4 py-2 text-sm font-semibold text-primary-foreground">I&apos;m interested</span>
            <span className="rounded-md border border-border-strong bg-surface px-4 py-2 text-sm font-semibold text-ink">Not interested</span>
          </div>
        ) : null}
        {interestedQuestions ? <p className="mt-3 text-xs text-ink-muted">“I&apos;m interested” asks {interestedQuestions}</p> : null}
      </div>
    </div>
  );
}
