import { Briefcase, Building2, Cpu, Handshake, MapPin, ShieldCheck, Target, Umbrella } from "lucide-react";
import { DetailSection } from "@/components/display/detail-section";
import { Badge } from "@/components/ui/badge";
import type { ProfileDetail } from "@/lib/types";
import { CountyCoverage } from "./county-coverage";
import { ProfileOwnersCard } from "./profile-owners";
import { chips, clientStatusList, emailLink, phoneLink, shortService, websiteLink } from "./profile-values";

/** The grouped, read-only sections of a synced profile. */
export function ProfileSections({ profile }: { profile: ProfileDetail }) {
  const { company, location, contact, services, clients, compliance, insurance, technology, manufacturers, recruiting } = profile;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <DetailSection
        title="Company"
        icon={Building2}
        items={[
          { label: "Legal company name", value: company.legalName, wide: true },
          { label: "DBA", value: company.dba },
          { label: "Profile group", value: company.profileGroup },
          { label: "Year founded", value: company.yearFounded },
          { label: "Years in business", value: company.yearsInBusiness },
          { label: "Employees", value: company.employees },
          { label: "Website", value: websiteLink(company.website), wide: true },
        ]}
      />
      <DetailSection
        title="Contact & location"
        icon={MapPin}
        items={[
          { label: "POC name", value: contact.pocName },
          { label: "Business phone", value: phoneLink(contact.phone) },
          { label: "Credentialing email", value: emailLink(contact.email), wide: true },
          { label: "Address", value: location.address, wide: true },
          { label: "City", value: location.city },
          { label: "State/Province", value: location.state },
          { label: "Zip/Postal code", value: location.zip },
          { label: "Country", value: location.country },
          { label: "State by zip", value: location.stateByZip?.replace(/;(?=\S)/g, "; "), wide: true },
          { label: "County by zip", value: location.countyByZip ? <CountyCoverage text={location.countyByZip} /> : null, wide: true },
        ]}
      />
      <div className="lg:col-span-2">
        <ProfileOwnersCard owners={profile.owners} />
      </div>
      <DetailSection
        title="Services"
        icon={Briefcase}
        items={[
          { label: "Services offered", value: chips(services.offered, "accent"), wide: true },
          { label: "Offers emergency services", value: services.emergencyServices },
          { label: `Services performed (${services.performed.length})`, value: chips(services.performed, "outline", shortService), wide: true },
        ]}
      />
      <DetailSection
        title="Clients & programs"
        icon={Handshake}
        items={[
          { label: "Initial client", value: clients.initialClient },
          { label: "Active clients", value: chips(clients.active, "accent"), wide: true },
          { label: "Additional programs", value: chips(clients.additionalPrograms), wide: true },
          { label: "Client compliance", value: clientStatusList(clients.compliance), wide: true },
          { label: "Client insurance", value: clientStatusList(clients.insurance), wide: true },
        ]}
      />
      <DetailSection
        title="Compliance"
        icon={ShieldCheck}
        items={[
          { label: "Background check level", value: compliance.backgroundCheckLevel },
          { label: "Financial screen", value: compliance.financialScreenStatus },
          { label: "Certifications submitted", value: chips(compliance.certifications), wide: true },
          { label: "Licenses submitted", value: chips(compliance.licenses), wide: true },
        ]}
      />
      <DetailSection
        title="Insurance"
        icon={Umbrella}
        items={[
          { label: "AL policy limits", value: insurance.alLimits },
          { label: "GL policy limits", value: insurance.glLimits },
          { label: "UL policy limits", value: insurance.ulLimits },
          { label: "WC/EL policy limits", value: insurance.wcElLimits },
          {
            label: "CPL expiry date",
            value: insurance.cplExpDate ? (
              <span className="inline-flex items-center gap-2">
                {insurance.cplExpDate}
                {insurance.cplExpired ? <Badge tone="danger">Expired</Badge> : null}
              </span>
            ) : null,
          },
        ]}
      />
      <DetailSection
        title="Software & IDs"
        icon={Cpu}
        items={[
          { label: "Xactimate address", value: technology.xactimateAddress },
          { label: "Symbility ID", value: technology.symbilityId },
          { label: "MICA ID", value: technology.micaId },
          { label: "Uses MICA", value: technology.usesMica },
          { label: "Software platforms", value: chips(technology.platforms), wide: true },
          { label: "GAF unique ID", value: manufacturers.gafUniqueId },
          { label: "GAF Master Elite", value: manufacturers.gafMasterElite },
          { label: "Owens Corning unique ID", value: manufacturers.owensCorningUniqueId },
          { label: "Owens Corning Platinum Preferred", value: manufacturers.owensCorningPlatinumPreferred },
          { label: "Contractor Connection unique ID", value: manufacturers.contractorConnectionUniqueId, wide: true },
        ]}
      />
      <DetailSection
        title="Recruiting"
        icon={Target}
        items={[
          { label: "Areas of need", value: chips(recruiting.areasOfNeed), wide: true },
          { label: "Not interested in", value: chips(recruiting.notInterestedIn), wide: true },
        ]}
      />
    </div>
  );
}
