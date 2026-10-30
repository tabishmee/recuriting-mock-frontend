"use client";

import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";

const PROVIDERS = [
  { id: "zoho", label: "Sign in with Zoho", mark: "Z" },
  { id: "google", label: "Sign in with Google", mark: "G" },
] as const;

/** Mocked SSO: both providers go straight to the app. */
export function SignInOptions() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [chosen, setChosen] = useState<string | null>(null);

  const signIn = (providerId: string) => {
    setChosen(providerId);
    startTransition(() => router.push("/overview"));
  };

  return (
    <div className="mt-6 flex flex-col gap-3">
      {PROVIDERS.map((provider) => (
        <Button
          key={provider.id}
          size="lg"
          variant={provider.id === "zoho" ? "primary" : "secondary"}
          disabled={pending}
          onClick={() => signIn(provider.id)}
          className="w-full justify-center"
        >
          {pending && chosen === provider.id ? (
            <Loader2 aria-hidden className="animate-spin" />
          ) : (
            <span aria-hidden className="grid size-5 place-items-center rounded bg-surface-sunken text-xs font-bold text-ink">
              {provider.mark}
            </span>
          )}
          {provider.label}
        </Button>
      ))}
    </div>
  );
}
