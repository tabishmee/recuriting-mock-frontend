import { Skeleton } from "@/components/ui/skeleton";
import { HeaderSkeleton, PanelSkeleton } from "./skeletons";

export function WizardPageSkeleton() {
  return (
    <div role="status" aria-label="Loading" className="skeleton-enter">
      <HeaderSkeleton />
      <div className="mb-6 grid grid-cols-4 gap-2">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-14" />
        ))}
      </div>
      <PanelSkeleton lines={8} />
    </div>
  );
}
