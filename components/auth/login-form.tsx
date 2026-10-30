"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, ArrowRight, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { PasswordInput } from "@/components/forms/password-input";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { loginAction } from "@/lib/actions/auth";
import { loginSchema, type LoginValues } from "@/lib/schemas/auth";

export function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [redirecting, startRedirect] = useTransition();
  const form = useForm<LoginValues>({ resolver: zodResolver(loginSchema), defaultValues: { email: "", password: "" } });
  const { errors, isSubmitting } = form.formState;
  const busy = isSubmitting || redirecting;

  const submit = form.handleSubmit(async (values) => {
    setError(null);
    // Read at submit time: avoids a Suspense boundary just for one query param.
    const next = new URLSearchParams(window.location.search).get("next") ?? undefined;
    const result = await loginAction({ ...values, next });
    if (!result.ok) {
      setError(result.error);
      form.setValue("password", "");
      form.setFocus("password");
      return;
    }
    startRedirect(() => router.replace(result.data.redirectTo));
  });

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5" aria-describedby={error ? "login-error" : undefined}>
      {error ? (
        <p
          id="login-error"
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-danger/30 bg-danger-soft px-3 py-2.5 text-sm text-danger animate-pop-in"
        >
          <AlertCircle aria-hidden className="mt-0.5 size-4 shrink-0" />
          {error}
        </p>
      ) : null}
      <Field id="login-email" label="Work email" error={errors.email?.message}>
        {(aria) => (
          <Input
            {...aria}
            type="email"
            autoComplete="username"
            autoFocus
            placeholder="you@company.com"
            className="h-10"
            {...form.register("email")}
          />
        )}
      </Field>
      <Field id="login-password" label="Password" error={errors.password?.message}>
        {(aria) => (
          <PasswordInput {...aria} autoComplete="current-password" className="h-10" {...form.register("password")} />
        )}
      </Field>
      <Button type="submit" variant="primary" size="lg" disabled={busy} className="mt-1 h-11 w-full">
        {busy ? <Loader2 className="animate-spin" /> : null}
        {redirecting ? "Signing you in…" : isSubmitting ? "Checking…" : "Sign in"}
        {!busy ? <ArrowRight /> : null}
      </Button>
    </form>
  );
}
