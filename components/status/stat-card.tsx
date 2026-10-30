import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils/cn";

type StatCardProps = {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  icon: LucideIcon;
  tone?: "default" | "accent" | "possible" | "danger";
  className?: string;
};

const ICON_TONE = {
  default: "bg-surface-sunken text-ink-muted",
  accent: "bg-accent-soft text-accent",
  possible: "bg-possible-soft text-possible",
  danger: "bg-danger-soft text-danger",
};

export function StatCard({ label, value, hint, icon: Icon, tone = "default", className }: StatCardProps) {
  return (
    <Card className={cn("p-5 transition-shadow duration-200 hover:shadow-pop", className)}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-ink-muted">{label}</p>
        <span className={cn("grid size-8 place-items-center rounded-lg", ICON_TONE[tone])}>
          <Icon aria-hidden className="size-4" />
        </span>
      </div>
      <p className="mt-2 text-2xl font-semibold tracking-tight text-ink tabular-nums">{value}</p>
      {hint ? <div className="mt-1 text-xs text-ink-muted">{hint}</div> : null}
    </Card>
  );
}
