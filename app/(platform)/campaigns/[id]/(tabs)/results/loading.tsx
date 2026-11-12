import { PanelSkeleton, StatCardsSkeleton } from "@/components/feedback/skeletons";

export default function Loading() {
  return (
    <div className="flex flex-col gap-6">
      <StatCardsSkeleton count={5} />
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <PanelSkeleton lines={5} />
        <PanelSkeleton lines={5} />
      </div>
    </div>
  );
}
