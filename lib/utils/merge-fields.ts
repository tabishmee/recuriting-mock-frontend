/** Sample values used to preview `{{merge_field}}` tokens. */
export const SAMPLE_MERGE_VALUES: Record<string, string> = {
  poc_name: "Dana Hart",
  company_name: "Hart Roofing LLC",
  city: "Austin",
  state: "TX",
  campaign_name: "Texas Region Roofing Recruitment",
  sender_name: "ProfileGorilla Network Team",
  response_link: "https://example.com/respond/abc123",
  interested_link: "https://example.com/respond/abc123?answer=interested",
  not_interested_link: "https://example.com/respond/abc123?answer=not_interested",
};

const TOKEN = /\{\{\s*([a-z_]+)\s*\}\}/g;

const escapeHtml = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Replaces tokens in plain text (e.g. a subject line). Unknown tokens stay visible. */
export function renderMergeText(template: string, values = SAMPLE_MERGE_VALUES): string {
  return template.replace(TOKEN, (match, token: string) => values[token] ?? match);
}

/** Replaces tokens inside editor HTML, escaping the inserted values. */
export function renderMergeHtml(html: string, values = SAMPLE_MERGE_VALUES): string {
  return html.replace(TOKEN, (match, token: string) => {
    const value = values[token];
    return value === undefined ? match : `<mark data-merge>${escapeHtml(value)}</mark>`;
  });
}
