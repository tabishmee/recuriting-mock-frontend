import { ArrowLeft, LockKeyhole } from "lucide-react";
import Link from "next/link";
import { HOME_PATH } from "@/config/auth";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

type NoAccessProps = { title?: string; message: string; back?: { href: string; label: string } };

/** Shown instead of a page the signed-in role can't use. */
export function NoAccess({ title = "You don't have access to this page", message, back = { href: HOME_PATH, label: "Back to Overview" } }: NoAccessProps) {
  return (
    <Card role="alert" className="mx-auto mt-10 max-w-lg p-6 animate-pop-in">
      <span aria-hidden className="grid size-10 place-items-center rounded-lg bg-surface-sunken text-ink-muted">
        <LockKeyhole className="size-5" />
      </span>
      <h2 className="mt-4 text-base font-semibold text-ink">{title}</h2>
      <p className="mt-1 text-sm text-ink-muted">{message}</p>
      <Button asChild variant="secondary" className="mt-5">
        <Link href={back.href}>
          <ArrowLeft /> {back.label}
        </Link>
      </Button>
    </Card>
  );
}

/** A quiet note where edit controls would be, for roles that can only look. */
export function ViewOnlyNote({ children }: { children: string }) {
  return (
    <p className="flex items-center gap-1.5 text-xs text-ink-muted">
      <LockKeyhole aria-hidden className="size-3.5 shrink-0" />
      {children}
    </p>
  );
}

/** Shown at the top of an editor for roles that can look but not change (e.g. recruiters and viewers on Content). */
export function ViewOnlyBadge() {
  return (
    <Badge tone="outline" title="You can view this. Only admins can change it.">
      <LockKeyhole aria-hidden /> View only
    </Badge>
  );
}
