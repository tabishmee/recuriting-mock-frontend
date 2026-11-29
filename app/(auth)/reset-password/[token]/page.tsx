import { ArrowLeft, RotateCcw } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ExpiredLink } from "@/components/auth/auth-notice";
import { AuthFormSkeleton } from "@/components/auth/auth-form-skeleton";
import { SetPasswordForm } from "@/components/auth/set-password-form";
import { Button } from "@/components/ui/button";
import { checkAuthLink } from "@/lib/data/users";

export const metadata: Metadata = { title: "Choose a new password" };

async function ResetPassword({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const check = await checkAuthLink(token, "reset");
  if (check.status !== "valid") {
    const unavailable = check.status === "unavailable";
    return (
      <ExpiredLink
        title={unavailable ? "We couldn't check this link" : "This link has expired"}
        message={
          unavailable
            ? "The server didn't respond. Try again in a moment."
            : "Reset links work once and for 60 minutes. Request a new one and use the latest email."
        }
        action={
          <>
            <Button asChild variant="primary" size="lg" className="h-11 w-full">
              {unavailable ? (
                <a href={`/reset-password/${encodeURIComponent(token)}`}>
                  <RotateCcw /> Try again
                </a>
              ) : (
                <Link href="/forgot-password">
                  <RotateCcw /> Request a new link
                </Link>
              )}
            </Button>
            <Button asChild variant="ghost">
              <Link href="/login">
                <ArrowLeft /> Back to sign in
              </Link>
            </Button>
          </>
        }
      />
    );
  }
  return (
    <div className="animate-pop-in">
      <h1 className="text-2xl font-semibold tracking-tight text-ink">Choose a new password</h1>
      <p className="mt-1.5 text-sm text-ink-muted">
        For <span className="inline-block max-w-full font-medium break-all text-ink">{check.link.email}</span>. You&apos;ll be signed out everywhere else.
      </p>
      <div className="mt-8">
        <SetPasswordForm token={token} email={check.link.email} mode="reset" />
      </div>
    </div>
  );
}

export default function ResetPasswordPage({ params }: PageProps<"/reset-password/[token]">) {
  return (
    <Suspense fallback={<AuthFormSkeleton />}>
      <ResetPassword params={params} />
    </Suspense>
  );
}
