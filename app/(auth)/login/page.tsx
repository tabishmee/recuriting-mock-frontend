import { MailOpen } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/auth/login-form";
import { LoginNotice } from "@/components/auth/login-notice";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <div className="animate-pop-in">
      <h1 className="text-2xl font-semibold tracking-tight text-ink">Sign in</h1>
      <p className="mt-1.5 text-sm text-ink-muted">Welcome back. Use your work email and password.</p>
      <Suspense fallback={null}>
        <LoginNotice />
      </Suspense>

      <div className="mt-8">
        <LoginForm />
      </div>

      <div className="mt-8 flex gap-3 rounded-lg border border-border bg-surface px-4 py-3 text-xs leading-relaxed text-ink-muted">
        <MailOpen aria-hidden className="mt-0.5 size-4 shrink-0 text-accent" />
        <p>First time here? Open the invitation email from your administrator.</p>
      </div>
    </div>
  );
}
