import { AlertTriangle, ArrowLeft, CheckCircle2, Globe, Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { ProfileStatusBadge } from "@/components/status/status-badges";
import { Card } from "@/components/ui/card";
import { formatTin } from "@/lib/profiles/detail";
import type { ProfileDetail } from "@/lib/types";
import { ProfileGorillaLink } from "../profile-gorilla-link";

const text = (profile: ProfileDetail, key: string) => {
  const value = profile.values[key];
  return typeof value === "string" && value.trim() ? value.trim() : null;
};

type Fact = { label: string; value: ReactNode; title?: string };

const contactClass = "inline-flex min-w-0 items-center gap-1.5 text-ink-muted transition-colors duration-150 hover:text-accent [&_svg]:size-3.5 [&_svg]:shrink-0";

const empty = <span className="font-normal text-ink-subtle">—</span>;

/** Name, status, legal identity, quick contact, and six key facts in a fixed grid (same layout on every profile). */
export function ProfileHeader({
  profile,
  back,
  today,
  qualityCount,
}: {
  profile: ProfileDetail;
  back: { href: string; label: string };
  today: string;
  qualityCount: number;
}) {
  const place = [profile.city, profile.state].filter(Boolean).join(", ");
  const founded = profile.values.yearFounded;
  const years = typeof founded === "number" ? Number(today.slice(0, 4)) - founded : null;
  const franchisor = text(profile, "franchisorGroup");
  const group = franchisor ?? text(profile, "profileGroup");
  const tin = formatTin(text(profile, "taxId"));
  const employees = text(profile, "employees")?.replace(/\s+Employees?$/i, "");
  const website = profile.website;
  const legal = profile.legalName && profile.legalName !== profile.name ? profile.legalName : null;
  const dba = profile.dba && profile.dba !== profile.name ? profile.dba : null;

  const facts: Fact[] = [
    { label: "Tax ID (TIN)", value: tin ? <span className="normal-nums">{tin}</span> : empty },
    {
      label: "In business",
      value:
        typeof founded === "number" ? (
          <>
            {years !== null && years >= 0 ? `${years} ${years === 1 ? "year" : "years"}` : founded}
            <span className="font-normal text-ink-muted"> · since {founded}</span>
          </>
        ) : (
          empty
        ),
    },
    { label: "Employees", value: employees ?? empty },
    { label: franchisor ? "Franchisor group" : "Profile group", value: group ?? empty, title: group ?? undefined },
    { label: "Initial client", value: profile.initialClient ?? empty, title: profile.initialClient ?? undefined },
    {
      label: "Data quality",
      value: qualityCount ? (
        <Link href="?tab=quality" scroll={false} className="inline-flex items-center gap-1 text-possible hover:underline">
          <AlertTriangle aria-hidden className="size-3.5" /> {qualityCount} {qualityCount === 1 ? "issue" : "issues"}
        </Link>
      ) : (
        <span className="inline-flex items-center gap-1 text-strong">
          <CheckCircle2 aria-hidden className="size-3.5" /> Clean
        </span>
      ),
    },
  ];

  return (
    <header className="profile-record-header mb-5">
      <Link href={back.href} className="mb-3 inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-ink">
        <ArrowLeft aria-hidden className="size-3.5" /> {back.label}
      </Link>
      <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:gap-6">
        <div className="w-full min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <h1 className="profile-record-title min-w-0 text-2xl font-semibold tracking-tight break-words text-ink">{profile.name}</h1>
            <ProfileStatusBadge status={profile.status} />
          </div>
          {legal || dba ? (
            <p className="mt-1 text-sm text-ink-muted">
              {legal ? <span className="text-ink">{legal}</span> : null}
              {legal && dba ? <span aria-hidden> · </span> : null}
              {dba ? <>DBA {dba}</> : null}
            </p>
          ) : null}
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
            <span className="inline-flex items-center gap-1.5 text-ink-muted">
              <MapPin aria-hidden className="size-3.5" />
              {place || "Location unknown"}
            </span>
            {profile.email ? (
              <a href={`mailto:${profile.email}`} className={contactClass} title={profile.email}>
                <Mail aria-hidden /> <span className="truncate">{profile.email}</span>
              </a>
            ) : null}
            {profile.phone ? (
              <a href={`tel:${profile.phone.replace(/[^\d+]/g, "")}`} className={`${contactClass} normal-nums`}>
                <Phone aria-hidden /> {profile.phone}
              </a>
            ) : null}
            {website ? (
              <a href={/^https?:\/\//i.test(website) ? website : `https://${website}`} target="_blank" rel="noopener noreferrer" className={contactClass}>
                <Globe aria-hidden /> <span className="truncate">{website.replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, "")}</span>
              </a>
            ) : null}
          </div>
        </div>
        <ProfileGorillaLink profileId={profile.id} profileName={profile.name} className="profile-source-link" />
      </div>

      {/* A fixed grid with 1px gaps over the border colour: every cell the same size, every line aligned. */}
      <Card className="mt-4 overflow-hidden">
        <dl className="grid grid-cols-2 gap-px bg-border sm:grid-cols-3 xl:grid-cols-6">
          {facts.map((fact) => (
            <div key={fact.label} className="min-w-0 bg-surface px-4 py-3">
              <dt className="truncate text-xs text-ink-muted">{fact.label}</dt>
              <dd className="mt-1 line-clamp-2 text-sm font-medium break-words text-ink" title={fact.title}>
                {fact.value}
              </dd>
            </div>
          ))}
        </dl>
      </Card>
    </header>
  );
}
