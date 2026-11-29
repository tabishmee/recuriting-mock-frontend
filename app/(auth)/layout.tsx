import type { Metadata } from "next";
import type { ReactNode } from "react";
import { BrandMark } from "@/components/auth/brand-mark";
import { BrandPanel } from "@/components/auth/brand-panel";

// Sign-in, password and invite pages carry one-time tokens in the URL: never leak them as a referrer, never index them.
export const metadata: Metadata = { referrer: "no-referrer", robots: { index: false, follow: false } };

/** Brand panel on large screens, the form on the right (or alone on phones). */
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-dvh grid-cols-1 bg-background lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      <BrandPanel />
      <main className="flex items-center justify-center px-5 py-12 sm:px-10">
        <div className="w-full max-w-sm">
          <BrandMark className="mb-10 lg:hidden" />
          {children}
        </div>
      </main>
    </div>
  );
}
