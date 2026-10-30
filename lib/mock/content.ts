import type { DripSequence, EmailTemplate, QuestionSet } from "@/lib/types";

export const EMAIL_TEMPLATES: EmailTemplate[] = [
  {
    id: "tpl-roofing",
    name: "Roofing",
    campaignType: "recruiting",
    subject: "Roofing work in {{state}} for {{company_name}}",
    bodyHtml:
      "<p>Hi {{poc_name}},</p><p>We're growing our roofing network around <strong>{{city}}, {{state}}</strong> and {{company_name}} looks like a strong fit.</p><ul><li>Steady residential and storm work</li><li>Fast payment terms</li></ul><p>If you're interested, answer a few quick questions here: {{response_link}}</p><p>Thanks,<br>{{sender_name}}</p>",
    updatedAt: "2026-10-12T15:00:00.000Z",
  },
  {
    id: "tpl-gc-roofing",
    name: "GC & Roofing",
    campaignType: "recruiting",
    subject: "General contracting and roofing opportunities near {{city}}",
    bodyHtml:
      "<p>Hi {{poc_name}},</p><p>We have open GC and roofing assignments in <strong>{{state}}</strong> and would like to include {{company_name}}.</p><p>Tell us about your crews and availability: {{response_link}}</p><p>Best,<br>{{sender_name}}</p>",
    updatedAt: "2026-10-03T11:30:00.000Z",
  },
  {
    id: "tpl-gc-only",
    name: "GC Only",
    campaignType: "onboarding_matching",
    subject: "Next steps for {{company_name}} — general contracting",
    bodyHtml:
      "<p>Hi {{poc_name}},</p><p>Thanks for joining the network. We're matching new general contractors with open territories around {{city}}.</p><p>Confirm your service area here: {{response_link}}</p><p>{{sender_name}}</p>",
    updatedAt: "2026-09-22T09:15:00.000Z",
  },
];

export const QUESTION_SETS: QuestionSet[] = [
  {
    id: "qs-roofing",
    name: "Roofing capability check",
    description: "Confirms crew size, materials and storm availability.",
    updatedAt: "2026-10-11T10:00:00.000Z",
    questions: [
      { id: "q-r1", prompt: "Do you currently accept residential roofing jobs?", answerType: "yes_no", options: [], required: true, condition: null },
      { id: "q-r2", prompt: "Which roof types do you install?", answerType: "multi_choice", options: ["Shingle", "Metal", "Tile", "Flat / TPO"], required: true, condition: { questionId: "q-r1", equals: "Yes" } },
      { id: "q-r3", prompt: "How many crews can you deploy within 48 hours?", answerType: "number", options: [], required: true, condition: null },
      { id: "q-r4", prompt: "Anything else we should know?", answerType: "short_text", options: [], required: false, condition: null },
    ],
  },
  {
    id: "qs-gc",
    name: "GC readiness",
    description: "Licensing and service-area questions for general contractors.",
    updatedAt: "2026-09-25T14:20:00.000Z",
    questions: [
      { id: "q-g1", prompt: "Is your general contractor license current?", answerType: "yes_no", options: [], required: true, condition: null },
      { id: "q-g2", prompt: "What is your typical job size?", answerType: "single_choice", options: ["Under $10k", "$10k–$50k", "Over $50k"], required: true, condition: null },
      { id: "q-g3", prompt: "Earliest start date for new work", answerType: "date", options: [], required: false, condition: null },
    ],
  },
  {
    id: "qs-compliance",
    name: "Compliance document refresh",
    description: "Collects updated insurance and compliance details.",
    updatedAt: "2026-10-14T12:00:00.000Z",
    questions: [
      { id: "q-c1", prompt: "Has your CPL policy been renewed?", answerType: "yes_no", options: [], required: true, condition: null },
      { id: "q-c2", prompt: "New CPL expiration date", answerType: "date", options: [], required: true, condition: { questionId: "q-c1", equals: "Yes" } },
      { id: "q-c3", prompt: "Which documents can you upload this week?", answerType: "multi_choice", options: ["COI", "W-9", "License", "Background check"], required: false, condition: null },
    ],
  },
];

export const DRIP_SEQUENCES: DripSequence[] = [
  {
    id: "drip-standard",
    name: "Standard 3-touch",
    updatedAt: "2026-09-30T10:00:00.000Z",
    steps: [
      { id: "ds-1", label: "Invite", delayDays: 0, templateId: "tpl-roofing" },
      { id: "ds-2", label: "Follow-up 1", delayDays: 3, templateId: "tpl-roofing" },
      { id: "ds-3", label: "Follow-up 2", delayDays: 7, templateId: "tpl-gc-roofing" },
    ],
  },
  {
    id: "drip-urgent",
    name: "Compliance urgent",
    updatedAt: "2026-10-14T12:30:00.000Z",
    steps: [
      { id: "du-1", label: "Invite", delayDays: 0, templateId: "tpl-gc-roofing" },
      { id: "du-2", label: "Follow-up 1", delayDays: 2, templateId: "tpl-gc-roofing" },
      { id: "du-3", label: "Follow-up 2", delayDays: 4, templateId: "tpl-gc-roofing" },
      { id: "du-4", label: "Final reminder", delayDays: 7, templateId: "tpl-gc-roofing" },
    ],
  },
];
