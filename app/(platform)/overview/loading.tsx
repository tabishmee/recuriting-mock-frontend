import { HeaderSkeleton, PanelSkeleton, StatCardsSkeleton } from "@/components/feedback/skeletons";

export default function OverviewLoading() {
  return (
    <div role="status" aria-label="Loading overview" className="skeleton-enter flex flex-col gap-6">
      <HeaderSkeleton />
      <StatCardsSkeleton />
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[2fr_1fr]">
        <PanelSkeleton lines={6} />
        <PanelSkeleton lines={6} />
      </div>
    </div>
  );
}
