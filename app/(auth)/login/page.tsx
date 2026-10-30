import { KeyRound } from "lucide-react";
import type { Metadata } from "next";
import { BrandMark } from "@/components/auth/brand-mark";
import { BrandPanel } from "@/components/auth/brand-panel";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <div className="grid grid-cols-1 min-h-dvh bg-background lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      <BrandPanel />
      <main className="flex items-center justify-center px-6 py-12 sm:px-10">
        <div className="w-full max-w-sm animate-pop-in">
          <BrandMark className="mb-10 lg:hidden" />
          <h1 className="text-2xl font-semibold tracking-tight text-ink">Sign in</h1>
          <p className="mt-1.5 text-sm text-ink-muted">Welcome back. Use your work email and password.</p>

          <div className="mt-8">
            <LoginForm />
          </div>

          <div className="mt-8 flex gap-3 rounded-lg border border-border bg-surface px-4 py-3 text-xs leading-relaxed text-ink-muted">
            <KeyRound aria-hidden className="mt-0.5 size-4 shrink-0 text-accent" />
            <p>
              First time here? Use the temporary password from your invitation; you&apos;ll choose your own right after.
              Forgot your password? Ask an administrator to reset it.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
