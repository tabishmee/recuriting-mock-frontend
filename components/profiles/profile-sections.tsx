import { Briefcase, Building2, ShieldCheck, Umbrella, UserRound } from "lucide-react";
import { CLIENTS } from "@/config/constants";
import { Badge } from "@/components/ui/badge";
import type { Profile } from "@/lib/types";
import { referenceYear } from "@/lib/utils/clock";
import { formatCurrency, formatDate, formatNumber } from "@/lib/utils/format";
import { DetailSection } from "@/components/display/detail-section";

const yesNo = (value: boolean | null) => (value === null ? null : value ? "Yes" : "No");

function chips(values: readonly string[], tone: "outline" | "accent" = "outline") {
  if (!values.length) return null;
  return (
    <span className="flex flex-wrap gap-1">
      {values.map((value) => (
        <Badge key={value} tone={tone}>
          {value}
        </Badge>
      ))}
    </span>
  );
}

/** The grouped read-only sections of a profile detail page. */
export function ProfileSections({ profile }: { profile: Profile }) {
  const yearsInBusiness = profile.yearFounded === null ? null : referenceYear() - profile.yearFounded;
  const serviceFlags = (
    [
      ["GC", profile.servicesGC],
      ["Water Mitigation", profile.servicesWaterMitigation],
      ["Roofing", profile.servicesRoofing],
      ["Boardup & Tarping", profile.servicesBoardupTarping],
      ["Contents", profile.servicesContents],
      ["Fire & Smoke", profile.servicesFireSmoke],
      ["Mold", profile.servicesMold],
      ["Plumbing", profile.servicesPlumbing],
      ["Tree Removal", profile.servicesTreeRemoval],
    ] as const
  ).flatMap(([label, enabled]) => (enabled ? [label] : []));
  const compliance = CLIENTS.flatMap((client) => {
    const status = profile.clientCompliance[client];
    return status ? [{ client, status }] : [];
  });

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <DetailSection
        title="Company"
        icon={Building2}
        items={[
          { label: "Legal company name", value: profile.legalCompanyName, wide: true },
          { label: "DBA", value: profile.dba },
          { label: "Profile group", value: profile.profileGroup },
          { label: "Year founded", value: profile.yearFounded },
          { label: "Years in business", value: yearsInBusiness },
          { label: "Employees", value: formatNumber(profile.numberOfEmployees) },
          { label: "Website", value: profile.website },
        ]}
      />
      <DetailSection
        title="Contact"
        icon={UserRound}
        items={[
          { label: "POC name", value: profile.pocName },
          { label: "Business phone", value: profile.businessPhone },
          { label: "Credentialing email", value: profile.credentialingEmail, wide: true },
          { label: "Address", value: profile.address, wide: true },
          { label: "City", value: profile.city },
          { label: "State/Province", value: profile.state },
          { label: "Zip/Postal code", value: profile.zip },
          { label: "County by zip", value: profile.countyByZip },
          { label: "State by zip", value: profile.stateByZip },
          { label: "Country", value: profile.country },
        ]}
      />
      <DetailSection
        title="Services"
        icon={Briefcase}
        items={[
          { label: "Services performed", value: chips(profile.servicesPerformed, "accent"), wide: true },
          { label: "Service flags", value: chips(serviceFlags), wide: true },
          { label: "MSC strings", value: chips(profile.mscStrings), wide: true },
          { label: "Xactimate address", value: profile.xactimateAddress },
          { label: "Symbility ID", value: profile.symbilityId },
          { label: "MICA ID", value: profile.micaId },
          { label: "Uses MICA", value: yesNo(profile.usesMica) },
        ]}
      />
      <DetailSection
        title="Compliance"
        icon={ShieldCheck}
        items={[
          { label: "Initial client", value: profile.initialClient },
          { label: "Background check", value: profile.backgroundCheckLevel },
          { label: "Active clients", value: chips(profile.activeClients), wide: true },
          ...compliance.map(({ client, status }) => ({ label: `${client} compliance`, value: status })),
          { label: "Master Elite", value: yesNo(profile.masterElite) },
          { label: "Platinum Preferred", value: yesNo(profile.platinumPreferred) },
          { label: "Unique ID", value: profile.uniqueId },
          { label: "Owens Corning ID", value: profile.uniqueIdOwensCorning },
          { label: "Contractor Connection ID", value: profile.uniqueIdContractorConnection },
        ]}
      />
      <DetailSection
        title="Insurance"
        icon={Umbrella}
        items={[
          { label: "Client insurance status", value: profile.clientInsuranceStatus },
          { label: "CPL expiration", value: profile.cplExpDate ? formatDate(profile.cplExpDate) : null },
          { label: "GL policy limits", value: formatCurrency(profile.glPolicyLimits) },
          { label: "AL policy limits", value: formatCurrency(profile.alPolicyLimits) },
          { label: "UL policy limits", value: formatCurrency(profile.ulPolicyLimits) },
          { label: "WC/EL policy limits", value: formatCurrency(profile.wcElPolicyLimits) },
        ]}
      />
    </div>
  );
}
