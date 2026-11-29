import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { Label } from "./label";

type FieldProps = {
  id: string;
  label: string;
  description?: string;
  error?: string;
  optional?: boolean;
  /** Shown at the end of the label row, e.g. a "Forgot password?" link. */
  action?: ReactNode;
  className?: string;
  /** Receives the ids the control must reference for accessible descriptions. */
  children: (control: { id: string; "aria-describedby"?: string; "aria-invalid"?: boolean }) => ReactNode;
};

/** Label + control + help/error text, wired up with the right ARIA attributes. */
export function Field({ id, label, description, error, optional, action, className, children }: FieldProps) {
  const descriptionId = description ? `${id}-description` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [descriptionId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      {action ? (
        <div className="flex items-baseline justify-between gap-3">
          <Label htmlFor={id}>{label}</Label>
          {action}
        </div>
      ) : (
        <Label htmlFor={id}>
          {label}
          {optional ? <span className="ml-1 font-normal text-ink-subtle">(optional)</span> : null}
        </Label>
      )}
      {children({ id, "aria-describedby": describedBy, "aria-invalid": error ? true : undefined })}
      {description && !error ? (
        <p id={descriptionId} className="text-xs text-ink-muted">
          {description}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} role="alert" className="text-xs font-medium text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
