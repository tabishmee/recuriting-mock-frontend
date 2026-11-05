import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

type PageHeaderProps = {
  title: string;
  description: string;
  /** Primary action(s), right-aligned. */
  actions?: ReactNode;
  /** Badges or metadata shown under the description. */
  meta?: ReactNode;
  className?: string;
  /** Let the description use the full width instead of the usual readable measure. */
  wideDescription?: boolean;
};

export function PageHeader({ title, description, actions, meta, className, wideDescription = false }: PageHeaderProps) {
  return (
    <div className={cn("mb-6 flex flex-wrap items-start justify-between gap-4", className)}>
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold tracking-tight text-ink">{title}</h1>
        <p className={cn("mt-1 text-sm text-ink-muted", !wideDescription && "max-w-2xl")}>{description}</p>
        {meta ? <div className="mt-3 flex flex-wrap items-center gap-2">{meta}</div> : null}
      </div>
      {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
    </div>
  );
}
