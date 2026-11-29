import { Skeleton } from "@/components/ui/skeleton";

/** Placeholder while an invite or reset link is being checked. */
export function AuthFormSkeleton() {
  return (
    <div role="status" aria-label="Checking your link" className="flex flex-col gap-3">
      <Skeleton className="h-8 w-56" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="mt-6 h-10 w-full" />
      <Skeleton className="h-10 w-full" />
      <Skeleton className="mt-2 h-11 w-full" />
    </div>
  );
}
