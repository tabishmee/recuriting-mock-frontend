import { AlertCircle, CheckCircle2, Info } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

const TONES = {
  info: { icon: Info, className: "border-border bg-surface text-ink-muted" },
  success: { icon: CheckCircle2, className: "border-strong/25 bg-strong-soft text-strong" },
  danger: { icon: AlertCircle, className: "border-danger/30 bg-danger-soft text-danger" },
} as const;

/** One-line message above an auth form (signed out, link expired, password updated…). */
export function AuthNotice({ tone, children, id, className }: { tone: keyof typeof TONES; children: ReactNode; id?: string; className?: string }) {
  const { icon: Icon, className: toneClass } = TONES[tone];
  return (
    <p id={id} role={tone === "danger" ? "alert" : "status"} className={cn("flex items-start gap-2 rounded-lg border px-3 py-2.5 text-sm animate-pop-in", toneClass, className)}>
      <Icon aria-hidden className="mt-0.5 size-4 shrink-0" />
      <span>{children}</span>
    </p>
  );
}

/** The friendly dead end for an expired or used link. */
export function ExpiredLink({ title, message, action }: { title: string; message: string; action: ReactNode }) {
  return (
    <div className="animate-pop-in">
      <span aria-hidden className="grid size-11 place-items-center rounded-xl bg-possible-soft text-possible">
        <AlertCircle className="size-5" />
      </span>
      <h1 className="mt-5 text-2xl font-semibold tracking-tight text-ink">{title}</h1>
      <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">{message}</p>
      <div className="mt-8 flex flex-col gap-3">{action}</div>
    </div>
  );
}
