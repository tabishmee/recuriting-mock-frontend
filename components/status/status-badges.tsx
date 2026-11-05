import {
  AlertTriangle,
  CheckCircle2,
  CircleDashed,
  CircleSlash,
  Clock,
  PauseCircle,
  PlayCircle,
  UserMinus,
  XCircle,
} from "lucide-react";
import { CAMPAIGN_STATUSES, MATCH_STATUSES, RUN_STATUSES } from "@/config/constants";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import type { CampaignStatus, MatchStatus, ProfileStatus, RunStatus } from "@/lib/types";

const MATCH_TONE: Record<MatchStatus, BadgeTone> = { strong: "strong", possible: "possible", ncq: "ncq" };
const MATCH_ICON = { strong: CheckCircle2, possible: CircleDashed, ncq: CircleSlash };

export function MatchStatusBadge({ status, needsReview = false }: { status: MatchStatus; needsReview?: boolean }) {
  const Icon = MATCH_ICON[status];
  return (
    <span className="inline-flex items-center gap-1.5">
      <Badge tone={MATCH_TONE[status]}>
        <Icon aria-hidden /> {MATCH_STATUSES[status]}
      </Badge>
      {needsReview ? <NeedsReviewBadge /> : null}
    </span>
  );
}

export function NeedsReviewBadge() {
  return (
    <Badge tone="outline" title="A Required value is missing in the data">
      <AlertTriangle aria-hidden className="text-possible" /> Needs review
    </Badge>
  );
}

/** The profile matched but is already in another active campaign's pool, so it was left out. */
export function InOtherCampaignBadge({ campaigns }: { campaigns: { name: string }[] }) {
  const names = campaigns.map((campaign) => campaign.name).join(", ");
  return (
    <Badge tone="outline" title={`Already being recruited in ${names}`}>
      <UserMinus aria-hidden className="text-possible" /> In another campaign
    </Badge>
  );
}

const CAMPAIGN_TONE: Record<CampaignStatus, BadgeTone> = {
  draft: "neutral",
  active: "accent",
  paused: "possible",
  completed: "outline",
};
const CAMPAIGN_ICON = { draft: CircleDashed, active: PlayCircle, paused: PauseCircle, completed: CheckCircle2 };

export function CampaignStatusBadge({ status }: { status: CampaignStatus }) {
  const Icon = CAMPAIGN_ICON[status];
  return (
    <Badge tone={CAMPAIGN_TONE[status]}>
      <Icon aria-hidden /> {CAMPAIGN_STATUSES[status]}
    </Badge>
  );
}

const RUN_TONE: Record<RunStatus, BadgeTone> = { succeeded: "strong", partial: "possible", failed: "danger" };
const RUN_ICON = { succeeded: CheckCircle2, partial: Clock, failed: XCircle };

const RUN_SHORT_LABEL: Record<RunStatus, string> = { succeeded: "Succeeded", partial: "With errors", failed: "Failed" };

export function RunStatusBadge({ status, compact = false }: { status: RunStatus; compact?: boolean }) {
  const Icon = RUN_ICON[status];
  return (
    <Badge tone={RUN_TONE[status]} title={compact ? RUN_STATUSES[status] : undefined}>
      <Icon aria-hidden /> {compact ? RUN_SHORT_LABEL[status] : RUN_STATUSES[status]}
    </Badge>
  );
}

// Covers the demo statuses and the ones synced from Zoho; anything else is outlined.
const PROFILE_TONE: Record<string, BadgeTone> = {
  Active: "accent",
  Onboarding: "neutral",
  OnBoarding: "neutral",
  "App in Process": "neutral",
  "Action Needed": "possible",
  "Non-Completer": "possible",
  "Non-Starter": "ncq",
  Deactivated: "ncq",
  "Do Not Contact": "danger",
  "Pending Review": "outline",
  "Not Submitted": "outline",
};

export function ProfileStatusBadge({ status }: { status: ProfileStatus | string | null }) {
  if (!status) return <span className="text-ink-subtle">—</span>;
  return <Badge tone={PROFILE_TONE[status] ?? "outline"}>{status}</Badge>;
}
