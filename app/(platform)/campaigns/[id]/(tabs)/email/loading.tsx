import { TableSkeleton } from "@/components/feedback/skeletons";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div role="status" aria-label="Loading" className="skeleton-enter flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <Skeleton className="h-6 w-72 max-w-full" />
        <Skeleton className="h-8 w-80 max-w-[50%]" />
      </div>
      <Card className="grid grid-cols-3 gap-4 p-4 xl:grid-cols-9">
        {Array.from({ length: 9 }, (_, index) => (
          <div key={index} className="space-y-2">
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-6 w-12" />
            <Skeleton className="h-3 w-20" />
          </div>
        ))}
      </Card>
      <Skeleton className="h-28 w-full" />
      <TableSkeleton rows={6} columns={7} />
    </div>
  );
}
