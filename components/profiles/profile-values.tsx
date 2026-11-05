import type { ReactNode } from "react";
import { ChipList } from "@/components/display/chip-list";
import { Badge, type BadgeTone } from "@/components/ui/badge";

/** Small value renderers shared by the profile detail sections. Empty input returns null (shown as "—"). */

export const chips = (values: string[], tone?: BadgeTone, format?: (value: string) => string): ReactNode =>
  values.length ? <ChipList values={values} tone={tone} labels={format ? values.map(format) : undefined} /> : null;

const linkClass = "text-accent underline-offset-2 hover:underline";

export const emailLink = (email: string | null): ReactNode =>
  email ? (
    <a href={`mailto:${email}`} className={linkClass}>
      {email}
    </a>
  ) : null;

export const phoneLink = (phone: string | null): ReactNode =>
  phone ? (
    <a href={`tel:${phone.replace(/[^\d+]/g, "")}`} className={linkClass}>
      {phone}
    </a>
  ) : null;

export function websiteLink(website: string | null): ReactNode {
  if (!website) return null;
  const href = /^https?:\/\//i.test(website) ? website : `https://${website}`;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={`${linkClass} break-all`}>
      {website.replace(/^https?:\/\//i, "").replace(/\/$/, "")}
    </a>
  );
}

/** "Contractor - Single Trade - Roofing" reads as "Roofing"; the full value stays in the tooltip. */
export const shortService = (value: string) => value.replace(/^Contractor - /, "").replace(/^Single Trade - /, "");

function statusTone(status: string): BadgeTone {
  const value = status.toLowerCase();
  if (/^(compliant|meets standards|approved|active)$/.test(value)) return "strong";
  if (/non|expired|not |fail|below|denied/.test(value)) return "danger";
  if (/pending|review|progress|waiting/.test(value)) return "possible";
  return "neutral";
}

export function clientStatusList(items: { client: string; status: string }[]): ReactNode {
  if (!items.length) return null;
  return (
    <ul className="divide-y divide-border rounded-md border border-border">
      {items.map(({ client, status }) => (
        <li key={client} className="flex items-center justify-between gap-3 px-3 py-1.5">
          <span className="truncate text-ink">{client}</span>
          <Badge tone={statusTone(status)}>{status}</Badge>
        </li>
      ))}
    </ul>
  );
}
