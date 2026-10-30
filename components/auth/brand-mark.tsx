import { cn } from "@/lib/utils/cn";

/** "RE" badge plus product name, for the sign-in screens. */
export function BrandMark({ tone = "default", className }: { tone?: "default" | "inverse"; className?: string }) {
  const inverse = tone === "inverse";
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <span
        aria-hidden
        className={cn(
          "grid size-10 place-items-center rounded-lg text-sm font-bold",
          inverse ? "bg-accent text-accent-foreground" : "bg-primary text-primary-foreground",
        )}
      >
        RE
      </span>
      <span className="leading-tight">
        <span className={cn("block text-base font-semibold tracking-tight", inverse ? "text-primary-foreground" : "text-ink")}>
          Recruiting Engagement System
        </span>
        <span className={cn("block text-xs", inverse ? "text-primary-ink-muted" : "text-ink-muted")}>
          Contractor campaigns and matching
        </span>
      </span>
    </div>
  );
}
