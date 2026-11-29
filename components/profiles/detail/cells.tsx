import { ExternalLink, FileText, Mail, Phone, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Badge, type BadgeTone } from "@/components/ui/badge";
import { Tooltip } from "@/components/ui/tooltip";
import { expiryHint, expiryOf, statusTone } from "@/lib/profiles/detail";
import { cn } from "@/lib/utils/cn";
import { formatDate } from "@/lib/utils/format";

export type Flag = { field: string; label: string; raw: string; problem: string };

export const Dash = () => <span className="text-ink-subtle">—</span>;

export function StatusBadge({ status, title }: { status: string | null; title?: string }) {
  if (!status) return <Dash />;
  return (
    <Badge tone={statusTone(status)} title={title ?? status}>
      {status.replace(/^On File and /i, "")}
    </Badge>
  );
}

const EXPIRY_TONE = { expired: "danger", soon: "possible" } as const;

/** A date, with an "Expired" / "Expires in N days" hint when `today` is given. */
export function DateCell({ date, today }: { date: string | null; today?: string }) {
  if (!date) return <Dash />;
  const expiry = today ? expiryOf(date, today) : null;
  const hint = expiry ? expiryHint(expiry) : null;
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap">
      <span className={cn(expiry?.state === "expired" && "text-danger")}>{formatDate(date)}</span>
      {hint && expiry && (expiry.state === "expired" || expiry.state === "soon") ? <Badge tone={EXPIRY_TONE[expiry.state]}>{hint}</Badge> : null}
    </span>
  );
}

/** "×3" when Zoho had identical copies of a row. */
export function Copies({ copies }: { copies: number }) {
  if (copies <= 1) return null;
  return (
    <span title={`Zoho has ${copies} identical copies of this row`} className="ml-1.5 text-xs text-ink-subtle tabular-nums">
      ×{copies}
    </span>
  );
}

/** Small amber dot; the tooltip lists each raw value and why it failed cleaning. */
export function FlagDot({ flags }: { flags: Flag[] }) {
  if (!flags.length) return null;
  return (
    <Tooltip
      content={
        <span className="flex flex-col gap-0.5">
          {flags.map((flag) => (
            <span key={flag.field}>
              {flags.length > 1 ? `${flag.label}: ` : null}
              <span className="font-mono">{flag.raw}</span> → {flag.problem}
            </span>
          ))}
        </span>
      }
    >
      <span
        tabIndex={0}
        aria-label={`Flagged: ${flags.map((flag) => `${flag.label} ${flag.problem}`).join(", ")}`}
        className="ml-1.5 inline-block size-2 shrink-0 rounded-full bg-possible align-middle"
      />
    </Tooltip>
  );
}

/** One line of chips: the first `max`, then "+N" with the rest in a tooltip. */
export function ChipsCell({ values, max = 1, tone = "outline", mono = false }: { values: string[]; max?: number; tone?: BadgeTone; mono?: boolean }) {
  if (!values.length) return <Dash />;
  const rest = values.slice(max);
  return (
    <span className="inline-flex max-w-full shrink-0 items-center gap-1 whitespace-nowrap">
      {values.slice(0, max).map((value) => (
        <Badge key={value} tone={tone} title={value} className={cn("max-w-48 shrink-0 truncate", mono && "font-mono")}>
          <span className="truncate">{value}</span>
        </Badge>
      ))}
      {rest.length ? (
        <Tooltip content={rest.join(", ")}>
          <button type="button" className="rounded px-1 text-xs font-medium text-ink-muted tabular-nums hover:text-ink">
            +{rest.length}
          </button>
        </Tooltip>
      ) : null}
    </span>
  );
}

export function ExternalIconLink({ href, label }: { href: string | null; label: string }) {
  if (!href) return null;
  const url = /^https?:\/\//i.test(href) ? href : `https://${href}`;
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      title={`${label}: ${href}`}
      className="grid size-7 shrink-0 place-items-center rounded-md text-ink-muted transition-colors duration-150 hover:bg-accent-soft hover:text-accent"
    >
      <ExternalLink aria-hidden className="size-3.5" />
    </a>
  );
}

/** A file name with an icon; `full` wraps the whole name (expanded details) instead of truncating. */
export function FileName({ name, full = false }: { name: string | null; full?: boolean }) {
  if (!name) return <Dash />;
  return (
    <span title={name} className={cn("inline-flex items-center gap-1.5 text-ink-muted", full ? "max-w-full items-start" : "max-w-44")}>
      <FileText aria-hidden className={cn("size-3.5 shrink-0", full && "mt-0.5")} />
      <span className={full ? "break-all" : "truncate"}>{name}</span>
    </span>
  );
}

const linkClass = "text-accent underline-offset-2 hover:underline";

export function EmailLink({ email, className }: { email: string | null; className?: string }) {
  if (!email) return <Dash />;
  return (
    <a href={`mailto:${email}`} title={email} className={cn(linkClass, "block max-w-64 truncate", className)}>
      {email}
    </a>
  );
}

export function PhoneLink({ phone }: { phone: string | null }) {
  if (!phone) return <Dash />;
  return (
    <a href={`tel:${phone.replace(/[^\d+]/g, "")}`} className={cn(linkClass, "whitespace-nowrap normal-nums")}>
      {phone}
    </a>
  );
}

export function YesNo({ value }: { value: boolean | null }) {
  if (value === null) return <Dash />;
  return value ? <Badge tone="accent">Yes</Badge> : <Badge tone="outline">No</Badge>;
}

export function EmptyState({ icon: Icon, title, description }: { icon: LucideIcon; title: string; description?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 px-6 py-12 text-center">
      <span className="grid size-10 place-items-center rounded-full bg-surface-sunken text-ink-muted">
        <Icon aria-hidden className="size-5" />
      </span>
      <p className="text-sm font-medium text-ink">{title}</p>
      {description ? <p className="max-w-sm text-xs text-ink-muted">{description}</p> : null}
    </div>
  );
}

/** Uploaded file name plus the verification link, in one cell. */
export function Documents({ file, url }: { file: string | null; url: string | null }) {
  if (!file && !url) return <Dash />;
  return (
    <span className="inline-flex items-center gap-1">
      {file ? <FileName name={file} /> : null}
      <ExternalIconLink href={url} label="Open verification site" />
    </span>
  );
}

/** A name with small email/phone icon links; the full details are in the tooltip. */
export function Contact({ name, email, phone }: { name: string | null; email: string | null; phone: string | null }) {
  if (!name && !email && !phone) return <Dash />;
  const iconClass = "grid size-6 shrink-0 place-items-center rounded-md text-ink-muted hover:bg-accent-soft hover:text-accent";
  return (
    <span className="inline-flex max-w-60 items-center gap-1">
      <span className="truncate" title={[name, email, phone].filter(Boolean).join(" · ")}>
        {name ?? email ?? phone}
      </span>
      {email ? (
        <a href={`mailto:${email}`} aria-label={`Email ${email}`} title={email} className={iconClass}>
          <Mail aria-hidden className="size-3.5" />
        </a>
      ) : null}
      {phone ? (
        <a href={`tel:${phone.replace(/[^\d+]/g, "")}`} aria-label={`Call ${phone}`} title={phone} className={iconClass}>
          <Phone aria-hidden className="size-3.5" />
        </a>
      ) : null}
    </span>
  );
}

/** A full URL as a link (for expanded row details). */
export function UrlLink({ url }: { url: string | null }) {
  if (!url) return <Dash />;
  const href = /^https?:\/\//i.test(url) ? url : `https://${url}`;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cn(linkClass, "inline-flex max-w-full items-center gap-1 break-all")}>
      {url.replace(/^https?:\/\//i, "")}
      <ExternalLink aria-hidden className="size-3.5 shrink-0" />
    </a>
  );
}

/** Every value as a chip, wrapping (for expanded row details). */
export function Chips({ values }: { values: string[] }) {
  if (!values.length) return <Dash />;
  return (
    <span className="flex flex-wrap gap-1">
      {values.map((value) => (
        <Badge key={value} tone="outline" className="max-w-full">
          <span className="truncate">{value}</span>
        </Badge>
      ))}
    </span>
  );
}

/** Long free text, keeping its line breaks. */
export function LongText({ value }: { value: string | null }) {
  if (!value) return <Dash />;
  return <span className="whitespace-pre-line">{value}</span>;
}
