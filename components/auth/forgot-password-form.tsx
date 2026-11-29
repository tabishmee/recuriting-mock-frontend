"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, MailCheck, Send } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { forgotPasswordAction } from "@/lib/actions/auth";
import { forgotPasswordSchema, type ForgotPasswordValues } from "@/lib/schemas/auth";
import { AuthNotice } from "./auth-notice";

/** Asks for an email and always answers the same way, so it never reveals who is on the team. */
export function ForgotPasswordForm() {
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const form = useForm<ForgotPasswordValues>({ resolver: zodResolver(forgotPasswordSchema), defaultValues: { email: "" } });
  const { errors, isSubmitting } = form.formState;

  const submit = form.handleSubmit(async (values) => {
    setError(null);
    const result = await forgotPasswordAction(values);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setSentTo(result.data.email);
  });

  if (sentTo) {
    return (
      <div className="animate-pop-in">
        <span aria-hidden className="grid size-11 place-items-center rounded-xl bg-accent-soft text-accent">
          <MailCheck className="size-5" />
        </span>
        <h1 className="mt-5 text-2xl font-semibold tracking-tight text-ink">Check your email</h1>
        <p role="status" className="mt-1.5 text-sm leading-relaxed text-ink-muted">
          If <span className="inline-block max-w-full font-medium break-all text-ink">{sentTo}</span> is on the team, a reset link is on its way. It works for 60 minutes.
          Not on the team? Ask an administrator to invite you.
        </p>
        <div className="mt-8 flex flex-col gap-3">
          <Button asChild variant="primary" size="lg" className="h-11 w-full">
            <Link href="/login">
              <ArrowLeft /> Back to sign in
            </Link>
          </Button>
          <Button variant="ghost" onClick={() => setSentTo(null)}>
            Use a different email
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-pop-in">
      <h1 className="text-2xl font-semibold tracking-tight text-ink">Reset your password</h1>
      <p className="mt-1.5 text-sm text-ink-muted">Enter your work email and we&apos;ll send you a link to choose a new password.</p>
      <form onSubmit={submit} noValidate className="mt-8 flex flex-col gap-5">
        {error ? <AuthNotice tone="danger">{error}</AuthNotice> : null}
        <Field id="forgot-email" label="Work email" error={errors.email?.message}>
          {(aria) => <Input {...aria} type="email" autoComplete="username" autoFocus placeholder="you@company.com" className="h-10" {...form.register("email")} />}
        </Field>
        <Button type="submit" variant="primary" size="lg" loading={isSubmitting} className="mt-1 h-11 w-full">
          {isSubmitting ? "Sending…" : "Send reset link"}
          {!isSubmitting ? <Send /> : null}
        </Button>
      </form>
      <Link href="/login" className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted transition-colors hover:text-ink">
        <ArrowLeft aria-hidden className="size-4" /> Back to sign in
      </Link>
    </div>
  );
}
