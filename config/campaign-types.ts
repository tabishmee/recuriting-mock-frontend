export const CAMPAIGN_TYPES = {
  recruiting: {
    label: "Recruiting",
    description: "Find contractors to recruit or re-activate for a client program.",
  },
  compliance_outreach: {
    label: "Compliance Outreach",
    description: "Reach profiles with missing or expiring compliance documents.",
  },
  onboarding_matching: {
    label: "Onboarding Matching",
    description: "Match onboarding profiles to open territories and services.",
  },
  client_requirement_search: {
    label: "Client Requirement Search",
    description: "Answer a client request with the profiles that meet it.",
  },
} as const;

export type CampaignType = keyof typeof CAMPAIGN_TYPES;

export const CAMPAIGN_TYPE_KEYS = Object.keys(CAMPAIGN_TYPES) as [CampaignType, ...CampaignType[]];

export const campaignTypeOptions = CAMPAIGN_TYPE_KEYS.map((value) => ({
  value,
  label: CAMPAIGN_TYPES[value].label,
  description: CAMPAIGN_TYPES[value].description,
}));
