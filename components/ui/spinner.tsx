import { cn } from "@/lib/utils/cn";

type SpinnerProps = {
  className?: string;
  /** Announced to screen readers; without it the spinner is decorative (the button or text around it says what's happening). */
  label?: string;
};

/** The app's one loader: a faint ring with a growing, rotating arc. Inherits the text colour; size with `size-*`. */
export function Spinner({ className, label }: SpinnerProps) {
  return (
    <svg
      data-spinner=""
      viewBox="0 0 50 50"
      className={cn("spinner size-4 shrink-0", className)}
      role={label ? "status" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <circle cx="25" cy="25" r="20" fill="none" stroke="currentColor" strokeWidth="5" opacity="0.2" />
      <circle className="spinner-arc" cx="25" cy="25" r="20" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}
