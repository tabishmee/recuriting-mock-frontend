import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils/cn";
import { Skeleton } from "@/components/ui/skeleton";

/** Skeletons used by loading.tsx files. They mirror the real layouts to avoid jumps. */

export function HeaderSkeleton() {
  return (
    <div className="mb-6 flex items-start justify-between gap-4" aria-hidden>
      <div className="space-y-2">
        <Skeleton className="h-7 w-56" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>
      <Skeleton className="h-9 w-36" />
    </div>
  );
}

export function TableSkeleton({ rows = 10, columns = 6 }: { rows?: number; columns?: number }) {
  return (
    <Card className="overflow-hidden">
      <div className="flex gap-2 border-b border-border p-3">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-8 w-28" />
        ))}
      </div>
      <div className="divide-y divide-border">
        {Array.from({ length: rows }, (_, row) => (
          <div key={row} className="flex h-11 items-center gap-6 px-5">
            {Array.from({ length: columns }, (_, column) => (
              <Skeleton key={column} className={column === 0 ? "h-4 w-48" : "h-4 flex-1"} />
            ))}
          </div>
        ))}
      </div>
    </Card>
  );
}

export function StatCardsSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: count }, (_, index) => (
        <Card key={index} className="space-y-3 p-5">
          <Skeleton className="h-3.5 w-24" />
          <Skeleton className="h-7 w-20" />
          <Skeleton className="h-3 w-32" />
        </Card>
      ))}
    </div>
  );
}

export function PanelSkeleton({ lines = 5, className }: { lines?: number; className?: string }) {
  return (
    <Card className={cn("skeleton-enter", className)}>
      <div className="space-y-4 p-5">
        <Skeleton className="h-5 w-40" />
        {Array.from({ length: lines }, (_, index) => (
          <Skeleton key={index} className="h-4 w-full" />
        ))}
      </div>
    </Card>
  );
}

export function TablePageSkeleton() {
  return (
    <div role="status" aria-label="Loading" className="skeleton-enter">
      <HeaderSkeleton />
      <TableSkeleton />
    </div>
  );
}

export function SplitPageSkeleton() {
  return (
    <div role="status" aria-label="Loading" className="skeleton-enter">
      <HeaderSkeleton />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[18rem_1fr]">
        <PanelSkeleton lines={6} />
        <PanelSkeleton lines={10} />
      </div>
    </div>
  );
}

export function DetailPageSkeleton() {
  return (
    <div role="status" aria-label="Loading" className="skeleton-enter">
      <HeaderSkeleton />
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1fr_20rem]">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {Array.from({ length: 4 }, (_, index) => (
            <PanelSkeleton key={index} lines={4} />
          ))}
        </div>
        <PanelSkeleton lines={5} />
      </div>
    </div>
  );
}

export function CardGridPageSkeleton({ cards = 6 }: { cards?: number }) {
  return (
    <div role="status" aria-label="Loading" className="skeleton-enter">
      <HeaderSkeleton />
      <div className="mb-8">
        <StatCardsSkeleton />
      </div>
      <Skeleton className="mb-4 h-9 w-80 max-w-full" />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-3">
        {Array.from({ length: cards }, (_, index) => (
          <Card key={index} className="space-y-4 p-5">
            <div className="flex items-center gap-3">
              <Skeleton className="size-10 rounded-lg" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-3 w-28" />
              </div>
            </div>
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-6 w-2/3" />
            <Skeleton className="h-1.5 w-full" />
          </Card>
        ))}
      </div>
    </div>
  );
}
