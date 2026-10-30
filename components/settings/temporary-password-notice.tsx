"use client";

import { Check, Copy, KeyRound } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

type TemporaryPasswordNoticeProps = { name: string; email: string; password: string };

/** Shows a one-time temporary password with copy buttons for the admin to share. */
export function TemporaryPasswordNotice({ name, email, password }: TemporaryPasswordNoticeProps) {
  const [copied, setCopied] = useState<"password" | "details" | null>(null);

  const copy = async (what: "password" | "details") => {
    const text = what === "password" ? password : `Sign in at ${window.location.origin}/login\nEmail: ${email}\nTemporary password: ${password}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(what);
      setTimeout(() => setCopied(null), 2000);
    } catch {
      setCopied(null);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-ink-muted">
        Share these sign-in details with <span className="font-medium text-ink">{name}</span>. They&apos;ll be asked to
        choose their own password the first time they sign in.
      </p>
      <dl className="rounded-lg border border-border bg-surface-muted p-4 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-ink-muted">Email</dt>
          <dd className="truncate font-medium text-ink">{email}</dd>
        </div>
        <div className="mt-3 flex items-center justify-between gap-4">
          <dt className="flex items-center gap-1.5 text-ink-muted">
            <KeyRound aria-hidden className="size-3.5" /> Temporary password
          </dt>
          <dd className="flex items-center gap-2">
            <code className="rounded-md bg-surface px-2 py-1 font-mono text-sm font-semibold tracking-wide text-ink ring-1 ring-border">
              {password}
            </code>
            <Button variant="ghost" size="icon-sm" aria-label="Copy temporary password" onClick={() => copy("password")}>
              {copied === "password" ? <Check className="text-strong" /> : <Copy />}
            </Button>
          </dd>
        </div>
      </dl>
      <Button variant="secondary" onClick={() => copy("details")} className="self-start">
        {copied === "details" ? <Check className="text-strong" /> : <Copy />}
        {copied === "details" ? "Copied" : "Copy sign-in details"}
      </Button>
      <p className="text-xs text-ink-subtle">This password is shown only once. Reset it from the team list if it&apos;s lost.</p>
    </div>
  );
}
