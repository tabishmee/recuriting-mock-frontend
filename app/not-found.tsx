import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="grid min-h-screen place-items-center px-6">
      <div className="text-center">
        <p className="text-xs font-semibold tracking-wide text-accent uppercase">404</p>
        <h1 className="mt-2 text-2xl font-semibold text-ink">We couldn&apos;t find that page.</h1>
        <p className="mt-1 text-sm text-ink-muted">It may have been moved, or the link is incomplete.</p>
        <Button asChild variant="primary" className="mt-6">
          <Link href="/overview">Back to overview</Link>
        </Button>
      </div>
    </div>
  );
}
