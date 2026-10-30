import { LayoutGrid, ListChecks, RefreshCw, type LucideIcon } from "lucide-react";
import { BrandMark } from "./brand-mark";

const HIGHLIGHTS: { icon: LucideIcon; title: string; body: string }[] = [
  {
    icon: ListChecks,
    title: "Structured matching",
    body: "Required and Preferred criteria sort every profile into Strong, Possible or Not Currently Qualified.",
  },
  {
    icon: RefreshCw,
    title: "Always current",
    body: "Contractor profiles sync from Zoho Analytics, with data issues flagged for review.",
  },
  {
    icon: LayoutGrid,
    title: "Built for the team",
    body: "Campaign boards, exports and role-based access in one workspace.",
  },
];

/** Left half of the sign-in screen (large screens only). */
export function BrandPanel() {
  return (
    <aside className="relative hidden overflow-hidden bg-primary text-primary-foreground lg:flex lg:flex-col lg:justify-between lg:p-12 xl:p-16">
      {/* Quiet dot grid, faded toward the bottom. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,black,transparent_85%)] [background-image:radial-gradient(var(--primary-border)_1px,transparent_1px)] [background-size:22px_22px]"
      />
      <BrandMark tone="inverse" className="relative" />

      <div className="relative max-w-md">
        <p className="text-xs font-semibold tracking-[0.14em] text-primary-ink-muted uppercase">
          Contractor recruiting &amp; engagement
        </p>
        <h2 className="mt-4 text-3xl leading-tight font-semibold tracking-tight xl:text-4xl">
          Find and engage the right contractors, faster.
        </h2>
        <ul className="stagger-children mt-10 flex flex-col gap-6">
          {HIGHLIGHTS.map(({ icon: Icon, title, body }) => (
            <li key={title} className="flex gap-4">
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary-hover ring-1 ring-primary-border">
                <Icon aria-hidden className="size-4 text-accent-soft" />
              </span>
              <span>
                <span className="block text-sm font-semibold">{title}</span>
                <span className="mt-0.5 block text-sm leading-relaxed text-primary-ink-muted">{body}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>

      <p className="relative text-xs text-primary-ink-muted">Internal use only. Access is limited to authorized team members.</p>
    </aside>
  );
}
