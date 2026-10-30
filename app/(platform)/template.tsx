import type { ReactNode } from "react";

/** Re-mounts on each page change, so new pages fade in. Pure CSS: never delays content. */
export default function PlatformTemplate({ children }: { children: ReactNode }) {
  return <div className="animate-page-in">{children}</div>;
}
