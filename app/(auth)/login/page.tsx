import type { Metadata } from "next";
import { SignInOptions } from "@/components/auth/sign-in-options";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <div className="grid min-h-screen place-items-center bg-background px-4">
      <div className="w-full max-w-sm animate-pop-in">
        <div className="mb-6 flex items-center justify-center gap-2.5">
          <span
            aria-hidden
            className="grid size-9 place-items-center rounded-lg bg-primary text-sm font-bold text-primary-foreground"
          >
            PG
          </span>
          <span className="text-base font-semibold tracking-tight text-ink">
            ProfileGorilla <span className="font-normal text-ink-muted">· Campaigns</span>
          </span>
        </div>
        <div className="rounded-lg border border-border bg-surface p-6 shadow-card">
          <h1 className="text-xl font-semibold text-ink">Sign in</h1>
          <p className="mt-1 text-sm text-ink-muted">Use your work account. Access is limited to authorized admins.</p>
          <SignInOptions />
        </div>
        <p className="mt-4 text-center text-xs text-ink-muted">
          Trouble signing in? Ask a platform admin to check your role.
        </p>
      </div>
    </div>
  );
}
