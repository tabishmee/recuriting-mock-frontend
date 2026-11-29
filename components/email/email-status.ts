import type { BadgeTone } from "@/components/ui/badge";
import type { RECIPIENT_FILTERS, RECIPIENT_STATUSES, RESPONSE_FILTERS } from "@/lib/schemas/email-api";

export type RecipientStatus = (typeof RECIPIENT_STATUSES)[number];
export type RecipientFilter = (typeof RECIPIENT_FILTERS)[number];
export type ResponseFilter = (typeof RESPONSE_FILTERS)[number];

export const RECIPIENT_STATUS_LABELS: Record<RecipientStatus, string> = {
  responded: "Responded",
  clicked: "Clicked",
  opened: "Opened",
  delivered: "Delivered",
  sent: "Sent",
  scheduled: "Scheduled",
  bounced: "Bounced",
  blocked: "Blocked",
  failed: "Failed",
  cancelled: "Cancelled",
};

const RECIPIENT_STATUS_TONE: Record<RecipientStatus, BadgeTone> = {
  responded: "strong",
  clicked: "accent",
  opened: "accent",
  delivered: "neutral",
  sent: "neutral",
  scheduled: "outline",
  bounced: "danger",
  failed: "danger",
  blocked: "possible",
  cancelled: "ncq",
};

/** Badge tone for a recipient or step status; in-flight states (queued, sending) read as scheduled. */
export function emailStatusTone(status: string): BadgeTone {
  if (status === "queued" || status === "sending") return "outline";
  return RECIPIENT_STATUS_TONE[status as RecipientStatus] ?? "outline";
}

export function emailStatusLabel(status: string): string {
  if (status === "queued" || status === "sending") return "Sending";
  return RECIPIENT_STATUS_LABELS[status as RecipientStatus] ?? status;
}

export const RECIPIENT_FILTER_LABELS: Record<RecipientFilter, string> = {
  all: "All statuses",
  scheduled: "Scheduled",
  sent: "Sent",
  delivered: "Delivered",
  opened: "Opened",
  not_opened: "Not opened",
  clicked: "Clicked",
  bounced: "Bounced",
  failed: "Failed",
  blocked: "Blocked",
  cancelled: "Cancelled",
};

export const RESPONSE_FILTER_LABELS: Record<ResponseFilter, string> = {
  all: "Any response",
  interested: "Interested",
  not_interested: "Not interested",
  none: "No response",
};
