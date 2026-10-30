import { AlertTriangle, ArrowRight } from "lucide-react";
import Link from "next/link";
import { ACCOUNT_PATH } from "@/config/auth";
import { readSession } from "@/lib/auth/session";
import { getCredentialState } from "@/lib/data/auth";

/** App-wide reminder while the admin still signs in with the default password from config/auth.ts. */
export async function DefaultPasswordBanner() {
  const session = await readSession();
  const credential = session ? await getCredentialState(session.sub) : null;
  if (!credential?.usesDefaultPassword) return null;
  return (
    <div role="status" className="flex shrink-0 items-center justify-center gap-2 border-b border-danger/20 bg-danger-soft px-4 py-2 text-xs text-danger">
      <AlertTriangle aria-hidden className="size-3.5 shrink-0" />
      <span>You&apos;re using the default administrator password.</span>
      <Link href={ACCOUNT_PATH} className="inline-flex items-center gap-1 font-semibold underline-offset-2 hover:underline">
        Change it now <ArrowRight aria-hidden className="size-3" />
      </Link>
    </div>
  );
}
