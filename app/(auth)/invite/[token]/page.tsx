import { ArrowLeft, RotateCcw } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ROLE_DESCRIPTIONS, ROLES } from "@/config/constants";
import { ExpiredLink } from "@/components/auth/auth-notice";
import { AuthFormSkeleton } from "@/components/auth/auth-form-skeleton";
import { SetPasswordForm } from "@/components/auth/set-password-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { checkAuthLink } from "@/lib/data/users";

export const metadata: Metadata = { title: "Set up your account" };

async function AcceptInvite({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const check = await checkAuthLink(token, "invite");
  if (check.status !== "valid") {
    const unavailable = check.status === "unavailable";
    return (
      <ExpiredLink
        title={unavailable ? "We couldn't check this invitation" : "This invitation has expired"}
        message={
          unavailable
            ? "The server didn't respond. Try again in a moment."
            : "Invitations work once and for 7 days. Ask your administrator to resend the invitation, then use the newest email."
        }
        action={
          <Button asChild variant={unavailable ? "primary" : "secondary"} size="lg" className="h-11 w-full">
            {unavailable ? (
              <a href={`/invite/${encodeURIComponent(token)}`}>
                <RotateCcw /> Try again
              </a>
            ) : (
              <Link href="/login">
                <ArrowLeft /> Go to sign in
              </Link>
            )}
          </Button>
        }
      />
    );
  }
  const { name, email, role } = check.link;
  return (
    <div className="animate-pop-in">
      <h1 className="text-2xl font-semibold tracking-tight text-ink">Welcome, {name}</h1>
      <p className="mt-1.5 text-sm text-ink-muted">
        Set a password to finish your account for <span className="inline-block max-w-full font-medium break-all text-ink">{email}</span>.
      </p>
      <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-border bg-surface px-3 py-2.5">
        <Badge tone="accent" className="mt-px">{ROLES[role]}</Badge>
        <p className="text-xs leading-relaxed text-ink-muted">{ROLE_DESCRIPTIONS[role]}</p>
      </div>
      <div className="mt-8">
        <SetPasswordForm token={token} email={email} mode="invite" />
      </div>
    </div>
  );
}

export default function AcceptInvitePage({ params }: PageProps<"/invite/[token]">) {
  return (
    <Suspense fallback={<AuthFormSkeleton />}>
      <AcceptInvite params={params} />
    </Suspense>
  );
}
