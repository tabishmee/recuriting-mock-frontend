import { CircleDashed, UserMinus, type LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { Campaign } from "@/lib/types";
import { cn } from "@/lib/utils/cn";

type MatchingOptionsSummaryProps = Pick<Campaign, "includeMissingFields" | "excludeRecruited"> & {
  /** Campaign names by id, for a "specific campaigns" exclusion. */
  campaignNames: Record<string, string>;
  className?: string;
};

function exclusionText({ mode, campaignIds }: Campaign["excludeRecruited"], names: Record<string, string>): string {
  if (mode === "off") return "Candidates already in other campaigns can match.";
  if (mode === "any_active") return "Leaves out anyone already in the pool of another active campaign.";
  const listed = campaignIds.map((id) => names[id] ?? "a campaign that is no longer active");
  return `Leaves out anyone already in the pool of ${listed.join(", ")} (while active).`;
}

function Row({ icon: Icon, label, on, text }: { icon: LucideIcon; label: string; on: boolean; text: string }) {
  return (
    <li className="flex items-start gap-3">
      <span
        aria-hidden
        className={cn(
          "grid size-7 shrink-0 place-items-center rounded-md",
          on ? "bg-accent-soft text-accent" : "bg-surface-sunken text-ink-subtle",
        )}
      >
        <Icon className="size-3.5" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-center gap-2 text-sm font-medium text-ink">
          {label}
          <Badge tone={on ? "accent" : "neutral"}>{on ? "On" : "Off"}</Badge>
        </p>
        <p className="mt-0.5 text-xs leading-5 text-ink-muted">{text}</p>
      </div>
    </li>
  );
}

/** Read-only view of a campaign's matching options. */
export function MatchingOptionsSummary({
  includeMissingFields,
  excludeRecruited,
  campaignNames,
  className,
}: MatchingOptionsSummaryProps) {
  return (
    <ul className={cn("flex flex-col gap-3", className)}>
      <Row
        icon={CircleDashed}
        label="Include missing fields"
        on={includeMissingFields}
        text={
          includeMissingFields
            ? "Preferred criteria with no data on file count as met toward Strong Match."
            : "Preferred criteria with no data on file count as not met."
        }
      />
      <Row
        icon={UserMinus}
        label="Exclude candidates in other campaigns"
        on={excludeRecruited.mode !== "off"}
        text={exclusionText(excludeRecruited, campaignNames)}
      />
    </ul>
  );
}
