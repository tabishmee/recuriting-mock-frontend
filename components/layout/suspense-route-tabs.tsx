import { Suspense } from "react";
import { RouteTabs, TabsBar, type RouteTab } from "./route-tabs";

/** Route tabs that render a static fallback while the pathname resolves. */
export function SuspenseRouteTabs({ tabs, label }: { tabs: RouteTab[]; label: string }) {
  return (
    <Suspense fallback={<TabsBar tabs={tabs} activeHref={null} label={label} />}>
      <RouteTabs tabs={tabs} label={label} />
    </Suspense>
  );
}
