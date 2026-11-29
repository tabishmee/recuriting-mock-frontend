"use client";

import { Award, FileBadge, FileCheck2, FileUp, Home, Umbrella } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { expiryHint, expiryOf, insurancePolicies } from "@/lib/profiles/detail";
import type { ProfileDetail } from "@/lib/types";
import { Chips, ChipsCell, Contact, DateCell, Dash, Documents, EmailLink, EmptyState, FileName, LongText, PhoneLink, StatusBadge, UrlLink, YesNo } from "./cells";
import { RecordTable, type RowView } from "./record-rows";
import { TableCard, type Column } from "./record-table";

type License = ProfileDetail["licenses"][number];
type Certification = ProfileDetail["certifications"][number];
type Fortified = ProfileDetail["fortifiedPersonnel"][number];
type CoiRequest = ProfileDetail["coiRequests"][number];
type IcuUpload = ProfileDetail["icuUploads"][number];

const text = (value: string | null) => value ?? <Dash />;
const mono = (value: string | null) => (value ? <span className="font-mono text-xs">{value}</span> : <Dash />);


const idText = (value: string | null) => (value ? <span className="font-mono text-xs">{value}</span> : null);
const status = (value: string | null) => (value ? <StatusBadge status={value} /> : null);
const date = (value: string | null, today?: string) => (value ? <DateCell date={value} today={today} /> : null);
const file = (value: string | null) => (value ? <FileName name={value} full /> : null);
const email = (value: string | null) => (value ? <EmailLink email={value} className="max-w-full" /> : null);
const phone = (value: string | null) => (value ? <PhoneLink phone={value} /> : null);
const chips = (values: string[]) => (values.length ? <Chips values={values} /> : null);
const longText = (value: string | null) => (value ? <LongText value={value} /> : null);
const yesNo = (value: boolean | null) => (value === null ? null : <YesNo value={value} />);
const joined = (...parts: (string | null)[]) => parts.filter(Boolean).join(" · ") || null;

/** A status badge plus "Expired" / "Expires in N days" when it applies. */
function ExpiryBadges({ status: value, expiresOn, today }: { status: string | null; expiresOn: string | null; today: string }) {
  const expiry = expiryOf(expiresOn, today);
  const hint = expiryHint(expiry);
  return (
    <>
      {value ? <StatusBadge status={value} /> : null}
      {hint && (expiry.state === "expired" || expiry.state === "soon") ? <Badge tone={expiry.state === "expired" ? "danger" : "possible"}>{hint}</Badge> : null}
    </>
  );
}

const licenseView = (today: string): RowView<License> => ({
  title: (row) => row.licenseType ?? "License",
  subtitle: (row) => joined(row.state, row.licenseNumber ? `#${row.licenseNumber}` : null),
  badges: (row) => <ExpiryBadges status={row.status} expiresOn={row.expiresOn} today={today} />,
  details: (row) => [
    { group: "License", label: "State", value: row.state },
    { group: "License", label: "Number", value: idText(row.licenseNumber) },
    { group: "License", label: "Holder", value: row.holderName, wide: true },
    { group: "License", label: "Services covered", value: chips(row.servicesCovered), wide: true },
    { group: "Dates", label: "Expires", value: date(row.expiresOn, today) },
    { group: "Dates", label: "Verified", value: date(row.verifiedOn) },
    { group: "Dates", label: "Uploaded", value: date(row.uploadedOn) },
    { group: "Documents", label: "Uploaded file", value: file(row.uploadFile), wide: true },
    { group: "Documents", label: "Verification link", value: row.verificationUrl ? <UrlLink url={row.verificationUrl} /> : null, wide: true },
    { group: "Notes", label: "Notes", value: longText(row.notes), wide: true },
  ],
});

const certificationView = (today: string): RowView<Certification> => ({
  title: (row) => row.certType ?? "Certification",
  subtitle: (row) => row.issuingEntity,
  badges: (row) => <ExpiryBadges status={row.status} expiresOn={row.expiresOn} today={today} />,
  details: (row) => [
    { group: "Certification", label: "Issuing entity", value: row.issuingEntity },
    { group: "Certification", label: "Number", value: idText(row.certNumber) },
    { group: "Certification", label: "Compliance", value: row.compliance },
    { group: "Certification", label: "Holder", value: row.holderName, wide: true },
    { group: "Dates", label: "Expires", value: date(row.expiresOn, today) },
    { group: "Dates", label: "Verified", value: date(row.verifiedOn) },
    { group: "Documents", label: "Uploaded file", value: file(row.uploadFile), wide: true },
    { group: "Documents", label: "Verification file", value: file(row.verificationFile), wide: true },
    { group: "Documents", label: "Verification link", value: row.verificationUrl ? <UrlLink url={row.verificationUrl} /> : null, wide: true },
    { group: "Notes", label: "Notes", value: longText(row.notes), wide: true },
  ],
});

const fortifiedView: RowView<Fortified> = {
  title: (row) => row.name ?? "Name not on file",
  subtitle: (row) => joined(row.designationType, row.expertiseTypes),
  badges: (row) => (
    <>
      {status(row.activationStatus)}
      {row.agreementStatus ? <Badge tone="outline">Agreement: {row.agreementStatus}</Badge> : null}
    </>
  ),
  details: (row) => [
    { group: "Person", label: "Email", value: email(row.email) },
    { group: "Person", label: "Phone", value: phone(row.phone) },
    { group: "Person", label: "Designation", value: row.designationType },
    { group: "Person", label: "Expertise", value: row.expertiseTypes },
    { group: "Status", label: "Agreement completed", value: date(row.agreementCompletedOn) },
    { group: "Status", label: "Exam passed", value: date(row.examCompletedOn) },
    { group: "Status", label: "Exam pending since", value: date(row.examPendingOn) },
    { group: "Status", label: "Agreement file", value: file(row.agreementFile), wide: true },
    { group: "Identifiers", label: "Provider ID", value: idText(row.providerId) },
    { group: "Identifiers", label: "Unique ID", value: idText(row.uniqueId) },
    { group: "Identifiers", label: "PreQual managed", value: yesNo(row.prequalManaged) },
    { group: "Notes", label: "Notes", value: longText(row.notes), wide: true },
  ],
};

const coiView = (today: string): RowView<CoiRequest> => ({
  title: (row) => row.certHolder ?? "COI request",
  subtitle: (row) => row.coverageTypes.join(", ") || null,
  badges: (row) => <ExpiryBadges status={row.status} expiresOn={row.expiresOn} today={today} />,
  details: (row) => [
    { group: "Request", label: "Expires", value: date(row.expiresOn, today) },
    { group: "Request", label: "Agent email", value: email(row.agentEmail) },
    { group: "Request", label: "Coverage", value: chips(row.coverageTypes), wide: true },
    { group: "Request", label: "Summary report", value: file(row.summaryReport), wide: true },
  ],
});

const icuView: RowView<IcuUpload> = {
  title: (row) => row.certHolder ?? row.certHolderEntered ?? "Certificate upload",
  subtitle: (row) => row.agencyName,
  badges: (row) => (row.needsReview ? <Badge tone="possible">Needs review</Badge> : row.needsReview === false ? <Badge tone="outline">Reviewed</Badge> : null),
  details: (row) => [
    { group: "Certificate", label: "Certificate holder", value: row.certHolder },
    { group: "Certificate", label: "Holder as entered", value: row.certHolderEntered },
    { group: "Certificate", label: "Uploaded", value: date(row.uploadedOn) },
    { group: "Certificate", label: "Coverage", value: chips(row.coverageTypes), wide: true },
    { group: "Certificate", label: "Coverage as entered", value: row.coverageTypesEntered, wide: true },
    { group: "Agent", label: "Agency", value: row.agencyName, wide: true },
    { group: "Agent", label: "Email", value: email(row.agentEmail) },
    { group: "Agent", label: "Phone", value: phone(row.agentPhone) },
  ],
};

export function LicensesTab({ licenses, today }: { licenses: License[]; today: string }) {
  const columns: Column<License>[] = [
    { id: "type", header: "License", cell: (row) => <span className="font-medium">{row.licenseType ?? "Type not on file"}</span>, className: "max-w-72" },
    { id: "state", header: "State", value: (row) => row.state, cell: (row) => text(row.state) },
    { id: "number", header: "Number", value: (row) => row.licenseNumber, cell: (row) => mono(row.licenseNumber) },
    { id: "status", header: "Status", value: (row) => row.status, cell: (row) => <StatusBadge status={row.status} /> },
    { id: "expires", header: "Expires", value: (row) => row.expiresOn, cell: (row) => <DateCell date={row.expiresOn} today={today} /> },
    { id: "docs", header: "File & verification", value: (row) => row.uploadFile ?? row.verificationUrl, cell: (row) => <Documents file={row.uploadFile} url={row.verificationUrl} /> },
  ];
  return (
    <TableCard title="Licenses" icon={FileBadge} count={licenses.length} description="Click a row for every detail.">
      {licenses.length ? (
        <RecordTable rows={licenses} columns={columns} label="Licenses" view={licenseView(today)} />
      ) : (
        <EmptyState icon={FileBadge} title="No licenses on file" description="Nothing in the Licenses table for this profile." />
      )}
    </TableCard>
  );
}

export function CertificationsTab({ certifications, today }: { certifications: Certification[]; today: string }) {
  const columns: Column<Certification>[] = [
    { id: "type", header: "Certification", cell: (row) => <span className="font-medium" title={row.certType ?? undefined}>{row.certType ?? "Type not on file"}</span>, className: "max-w-72" },
    { id: "issuer", header: "Issuer", value: (row) => row.issuingEntity, cell: (row) => text(row.issuingEntity) },
    { id: "status", header: "Status", value: (row) => row.status, cell: (row) => <StatusBadge status={row.status} /> },
    { id: "expires", header: "Expires", value: (row) => row.expiresOn, cell: (row) => <DateCell date={row.expiresOn} today={today} /> },
    { id: "docs", header: "File & verification", value: (row) => row.uploadFile ?? row.verificationUrl, cell: (row) => <Documents file={row.uploadFile} url={row.verificationUrl} /> },
  ];
  return (
    <TableCard title="Certifications" icon={Award} count={certifications.length} description="Click a row for every detail.">
      {certifications.length ? (
        <RecordTable rows={certifications} columns={columns} label="Certifications" view={certificationView(today)} />
      ) : (
        <EmptyState icon={Award} title="No certifications on file" description="Nothing in the Certifications table for this profile." />
      )}
    </TableCard>
  );
}

export function FortifiedTab({ people }: { people: Fortified[] }) {
  // A company-wide id repeated on every row reads better once, in the header.
  const ids = new Set(people.map((row) => row.uniqueId));
  const sharedId = ids.size === 1 ? [...ids][0] : null;
  const columns: Column<Fortified>[] = [
    { id: "name", header: "Name", cell: (row) => <Contact name={row.name} email={row.email} phone={row.phone} />, className: "max-w-64" },
    {
      id: "expertise",
      header: "Expertise",
      value: (row) => row.expertiseTypes,
      cell: (row) => <span className="block max-w-48 truncate" title={row.expertiseTypes ?? undefined}>{text(row.expertiseTypes)}</span>,
    },
    { id: "activation", header: "Activation", value: (row) => row.activationStatus, cell: (row) => <StatusBadge status={row.activationStatus} /> },
    {
      id: "agreement",
      header: "Agreement",
      value: (row) => row.agreementStatus ?? row.agreementCompletedOn,
      cell: (row) => (
        <span className="inline-flex items-center gap-2" title={row.agreementFile ?? undefined}>
          <StatusBadge status={row.agreementStatus} />
          {row.agreementCompletedOn ? <span className="text-ink-muted"><DateCell date={row.agreementCompletedOn} /></span> : null}
        </span>
      ),
    },
    {
      id: "exam",
      header: "Exam",
      value: (row) => row.examCompletedOn ?? row.examPendingOn,
      cell: (row) =>
        row.examCompletedOn ? (
          <span>Passed <DateCell date={row.examCompletedOn} /></span>
        ) : row.examPendingOn ? (
          <span className="text-possible">Pending <DateCell date={row.examPendingOn} /></span>
        ) : (
          <Dash />
        ),
    },
  ];
  return (
    <TableCard
      title="FORTIFIED personnel"
      icon={Home}
      count={people.length}
      description={
        sharedId ? (
          <>
            Unique ID <span className="font-mono">{sharedId}</span> · Click a row for every detail.
          </>
        ) : (
          "Click a row for every detail."
        )
      }
    >
      {people.length ? (
        <RecordTable rows={people} columns={columns} label="FORTIFIED personnel" view={fortifiedView} />
      ) : (
        <EmptyState icon={Home} title="No FORTIFIED personnel" />
      )}
    </TableCard>
  );
}

const POLICY_STATUS = {
  expired: { tone: "danger", label: "Expired" },
  soon: { tone: "possible", label: "Expiring" },
  active: { tone: "strong", label: "Active" },
  none: { tone: "outline", label: "No date" },
} as const;

export function InsuranceTab({ profile, today }: { profile: ProfileDetail; today: string }) {
  const policies = insurancePolicies(profile.values, today);
  const coiColumns: Column<CoiRequest>[] = [
    { id: "holder", header: "Certificate holder", cell: (row) => <span className="font-medium">{row.certHolder ?? "Holder not on file"}</span>, className: "max-w-72" },
    { id: "coverage", header: "Coverage", value: (row) => row.coverageTypes, cell: (row) => <ChipsCell values={row.coverageTypes} max={4} /> },
    { id: "expires", header: "Expires", value: (row) => row.expiresOn, cell: (row) => <DateCell date={row.expiresOn} today={today} /> },
    { id: "agent", header: "Agent email", value: (row) => row.agentEmail, cell: (row) => <EmailLink email={row.agentEmail} /> },
    { id: "status", header: "Status", value: (row) => row.status, cell: (row) => <StatusBadge status={row.status} /> },
    { id: "summary", header: "Summary", value: (row) => row.summaryReport, cell: (row) => <FileName name={row.summaryReport} /> },
  ];
  const icuColumns: Column<IcuUpload>[] = [
    {
      id: "holder",
      header: "Certificate holder",
      cell: (row) => (
        <span className="font-medium" title={row.certHolderEntered && row.certHolderEntered !== row.certHolder ? `Entered as “${row.certHolderEntered}”` : undefined}>
          {row.certHolder ?? row.certHolderEntered ?? "Holder not on file"}
        </span>
      ),
      className: "max-w-72",
    },
    { id: "coverage", header: "Coverage", value: (row) => row.coverageTypes, cell: (row) => <ChipsCell values={row.coverageTypes} max={4} /> },
    { id: "agency", header: "Agency", value: (row) => row.agencyName, cell: (row) => <span className="block max-w-56 truncate" title={row.agencyName ?? undefined}>{text(row.agencyName)}</span> },
    { id: "email", header: "Agent email", value: (row) => row.agentEmail, cell: (row) => <EmailLink email={row.agentEmail} /> },
    { id: "phone", header: "Agent phone", value: (row) => row.agentPhone, cell: (row) => <PhoneLink phone={row.agentPhone} /> },
    { id: "uploaded", header: "Uploaded", value: (row) => row.uploadedOn, cell: (row) => <DateCell date={row.uploadedOn} /> },
    {
      id: "review",
      header: "Review",
      value: (row) => row.needsReview,
      cell: (row) => (row.needsReview ? <Badge tone="possible">Needs review</Badge> : row.needsReview === false ? <Badge tone="outline">Reviewed</Badge> : <Dash />),
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      <TableCard title="Insurance policies" icon={Umbrella} count={policies.length} description="From the profile's insurance fields. Expiring means within 30 days.">
        {policies.length ? (
          <table className="w-full text-sm tabular-nums" aria-label="Insurance policies">
            <thead className="bg-surface-muted text-xs text-ink-muted">
              <tr className="h-9 border-b border-border text-left">
                <th className="px-3 pl-5 font-medium">Policy</th>
                <th className="px-3 font-medium">Limits</th>
                <th className="px-3 font-medium">Expires</th>
                <th className="px-3 pr-5 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {policies.map((policy) => {
                const status = POLICY_STATUS[policy.expiry.state];
                return (
                  <tr key={policy.prefix} className="h-10 border-b border-border last:border-0 hover:bg-surface-muted">
                    <td className="px-3 pl-5 whitespace-nowrap">
                      <span className="font-medium text-ink">{policy.label}</span>
                      <span className="ml-2 text-xs text-ink-subtle">{policy.short}</span>
                    </td>
                    <td className="px-3 whitespace-nowrap text-ink">{policy.limits ?? (policy.limit !== null ? policy.limit.toLocaleString("en-US") : <Dash />)}</td>
                    <td className="px-3 whitespace-nowrap">
                      <DateCell date={policy.expiresOn} today={today} />
                    </td>
                    <td className="px-3 pr-5">
                      <Badge tone={status.tone}>{status.label}</Badge>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <EmptyState icon={Umbrella} title="No insurance on file" description="None of the 11 policy types has limits or an expiry date." />
        )}
      </TableCard>
      <TableCard title="COI requests" icon={FileCheck2} count={profile.coiRequests.length} description="Click a row for every detail.">
        {profile.coiRequests.length ? (
          <RecordTable rows={profile.coiRequests} columns={coiColumns} label="COI requests" view={coiView(today)} />
        ) : (
          <EmptyState icon={FileCheck2} title="No COI requests" description="Nothing in the COI requests table for this profile." />
        )}
      </TableCard>
      <TableCard title="Insurance certificate uploads" icon={FileUp} count={profile.icuUploads.length} description="Click a row for every detail.">
        {profile.icuUploads.length ? (
          <RecordTable rows={profile.icuUploads} columns={icuColumns} label="Insurance certificate uploads" view={icuView} />
        ) : (
          <EmptyState icon={FileUp} title="No certificate uploads" description="Nothing in the ICU uploads table for this profile." />
        )}
      </TableCard>
    </div>
  );
}
