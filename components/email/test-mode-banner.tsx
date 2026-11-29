import { FlaskConical } from "lucide-react";
import type { EmailStatus } from "@/lib/data/email";
import { cn } from "@/lib/utils/cn";

/** Shown while the API is in test mode: only test profiles can receive email. */
export function TestModeBanner({ status, className }: { status: Pick<EmailStatus, "mode" | "testProfiles">; className?: string }) {
  if (status.mode !== "test") return null;
  const allowed = status.testProfiles.filter((profile) => profile.allowed);
  const who = allowed.length ? allowed.map((profile) => `${profile.name} · ${profile.email}`).join(", ") : "none set up";
  return (
    <p className={cn("flex items-start gap-2 rounded-lg border border-possible/30 bg-possible-soft px-3 py-2 text-sm text-possible", className)}>
      <FlaskConical aria-hidden className="mt-0.5 size-4 shrink-0" />
      <span>
        <span className="font-semibold">Test mode</span> — only test profiles ({who}) receive email. Real profiles are skipped.
      </span>
    </p>
  );
}
