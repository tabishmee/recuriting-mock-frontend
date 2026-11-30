# Recruiting Engagement System (frontend)

The internal campaign platform. Admins build structured campaigns (criteria with Required/Preferred rules, nested AND/OR groups and Gorilla Search-style search boxes) that sort synced contractor profiles into **Strong Match**, **Possible Match** and **Not Currently Qualified**.

Profiles, sync logs, campaigns, criteria fields, filter presets, search boxes, matching results, general settings, email content, campaign email (sending and tracking) and the team itself (people, passwords, invites, roles) come from the `recruiting-backend` API. This app only keeps the signed session cookie.

```bash
npm install
npm run dev        # http://localhost:3000 (redirects to /overview; /login is the sign-in page)
npm run lint
npm run build
npm test           # Vitest: matching engine, criteria validation, data layer
```

Stack: Next.js 16 App Router (Cache Components), React 19, TypeScript strict, Tailwind CSS v4, Radix primitives (shadcn-style, in `components/ui`), TanStack Table v9, react-hook-form + zod 4, Recharts, date-fns, motion, tiptap, sonner, exceljs.

## Folder structure

```
app/
  (auth)/login/                 Email + password sign-in
  (platform)/                   Sidebar + top bar shell (layout.tsx), page fade-in (template.tsx)
    overview/  profiles/  profiles/[id]/
    campaigns/  campaigns/new/  campaigns/[id]/edit/
    campaigns/[id]/(tabs)/      results · profiles · email · criteria · content · logs (shared header + tabs)
    filter-presets/  filter-presets/new/  filter-presets/[id]/
    search-boxes/  content/{templates,questions,drip-timing}/
    sync-logs/  settings/{general,users-roles,fields}/
  api/campaigns/[id]/export/    CSV / Excel export (route handler)
components/
  ui/                           Primitives only: button, select, multi-select, checkbox, dialog, sheet…
  layout/                       Sidebar, top bar, breadcrumbs, page header, route tabs
  data-table/                   Reusable server-paginated table, toolbar filters, URL state
  criteria-builder/             Nested AND/OR builder, plain-English sentence, live estimate
  status/                       Status badges, stat card, stacked status bar, data-issue chips
  campaign-wizard/  campaigns/  filter-presets/  profiles/  content/  search-boxes/  sync-logs/  settings/
  display/  feedback/  forms/  charts/   Shared display pieces, skeletons/errors, inputs, charts
config/                         Navigation, campaign types, operators, field library, constants
lib/
  data/                         Repositories, one per domain (the only data entry point)
  auth/                         Session cookie, current user (checked with the API), permission matrix
  matching/                     Criteria tree helpers and readable rule labels (matching itself runs in the API)
  actions/                      Server actions: validate with zod → call repositories → revalidate
  schemas/                      All zod schemas (forms, domain records, URL query parsing)
  types/                        Domain types inferred from the schemas
  export/  utils/               CSV/XLSX builders, formatting, clock, class names
```

Conventions:

- **Server Components by default.** `"use client"` only on interactive leaves (tables, forms, menus).
- **Every route** has `loading.tsx` (skeletons that mirror the layout) and `error.tsx` (shared `RouteError`).
- **List state lives in the URL** (`?state=TX&sort=name.asc&page=2`). Pages parse it with `lib/schemas/queries.ts`, ask the repository for one page, and render. Rows are never all sent to the browser.
- **Two views where it helps.** Campaigns and campaign results each have a Table and a Board (`?view=board`). Dragging a campaign card changes its status; dragging a result card sets a manual status for that profile in that campaign (kept across re-runs, shown as "manual", reversible with "Reset to computed"). Every drag has a keyboard equivalent in the card menu.
- **Status rules are adjustable.** The global Strong Match threshold lives in Settings; a campaign can override it in its Details step.
- **Matching options** (wizard step 2, under the criteria):
  - *Include missing fields*: a Preferred criterion whose value is blank in the data counts as **met** toward the Strong Match threshold, so incomplete profiles stay in the pool. A missing **Required** value is unchanged: Possible Match + Needs review.
  - *Exclude candidates in other campaigns*: off, any other **active** campaign, or specific campaigns. A profile that is Strong or Possible (after manual statuses) in one of those campaigns becomes Not Currently Qualified here, with an "In another campaign" badge and the campaign names in the row details and exports. Source campaigns are judged on their own rules only, so two campaigns can never exclude each other in a loop. A manual status still wins.
- **Deleting** always asks first (`components/ui/confirm-delete-dialog.tsx`). A campaign can be deleted from its header, its table row or its board card; its runs and manual statuses go with it, profiles never do. A search box that a campaign still uses can't be deleted, and the dialog names the campaigns.
- **Filter presets** are saved, reusable criteria (`/filter-presets`). Start a campaign from one (`/campaigns/new?preset=<id>`) or load one inside any criteria builder. Campaigns copy the criteria, so editing or deleting a preset never changes a campaign; "Used in" counts campaigns whose criteria are logically identical (`criteriaSignature`).
- **One matching path.** The API matches profiles for the builder's live estimate, the campaign results, the board and the exports, so they always agree.

## Design tokens

All colors are CSS variables in `app/globals.css`, mapped to Tailwind utilities in `@theme inline`. Components only use the utilities (`bg-surface`, `text-ink-muted`, `bg-strong-soft text-strong`…). There are no hex values in components.

| Token | Value | Utility | Use |
|---|---|---|---|
| `--background` | `#F7F6F3` | `bg-background` | App background |
| `--surface` | `#FFFFFF` | `bg-surface` | Cards, tables, panels |
| `--ink` / `--ink-muted` | `#1C2430` / `#5B6573` | `text-ink`, `text-ink-muted` | Primary / secondary text |
| `--border` | `#E3E1DC` | `border-border` | Borders and dividers |
| `--primary` | `#14324A` | `bg-primary` | Sidebar, primary buttons |
| `--accent` / `--accent-soft` | `#1F6F5C` / `#E6F0EC` | `text-accent`, `bg-accent-soft` | Active states, links, focus |
| `--strong` | `#1F7A5A` on `#DCEFE7` | `text-strong bg-strong-soft` | Strong Match |
| `--possible` | `#8A6214` on `#F7ECD3` | `text-possible bg-possible-soft` | Possible Match |
| `--ncq` | `#4A5563` on `#ECEEF1` | `text-ncq bg-ncq-soft` | Not Currently Qualified |
| `--danger` | `#A8432A` on `#F6E9E4` | `text-danger bg-danger-soft` | Errors, failed runs |

A few supporting tokens (`--surface-muted`, `--surface-sunken`, `--ink-subtle`, `--border-strong`, `--primary-hover`, `--overlay`, shadows and animation keyframes) follow the same pattern. **Dark mode** only needs a second set of variable values under a `[data-theme="dark"]` selector.

Type: Inter via `next/font`, tabular numbers on counts and tables; page title 24px, section 16px, body 14px, meta 12px. Radius: 8px cards and inputs, 6px badges. Table rows are 44px.

## Profiles come from the API

The Profiles list and detail pages read real synced data from `recruiting-backend` (Zoho Analytics → Neon Postgres). Campaign data comes from the API too (see below).

- `lib/api/client.ts` is a small fetch client with request/response interceptors, error mapping (`ApiError`) and zod-validated responses. `lib/api/server.ts` configures it (API key, request id, 15 s timeout, slow-call warnings) and is server-only, so the key never reaches the browser.
- `lib/api/profiles.ts` defines the endpoints; `lib/data/profiles.ts` is still the only thing pages call.
- Settings: `API_BASE_URL` (default `http://localhost:4000/api/v1`) and `API_KEY` (only when the backend requires one). Set both in the deployment environment, not in committed files.
- Run the backend (`npm run dev` in `recruiting-backend`) before opening the Profiles page locally.
- **Columns:** the picker lists every column from `GET /profiles/columns`; up to 7 are shown at once (plus Profile). The choice is remembered per browser (`localStorage`, `profiles.columns.v1`).
- **Advanced filters:** the right-hand panel filters on any column (value lists load on demand through a server action). Applied filters live in the URL as `?filters=[...]` and show as removable chips.
- **Caching:** profile data functions use `"use cache"` (pages about a minute, reference data a few minutes); the backend caches too.

## Campaigns, presets and search boxes come from the API

`lib/api/campaigns.ts` holds the typed clients; `lib/data/campaigns.ts`, `campaign-results.ts`, `filter-presets.ts`, `search-boxes.ts`, `settings.ts` and `runs.ts` call them and keep the function names the pages already used. Matching (statuses, scores, exclusions, overrides) runs in the API over the real profiles; this app only adds the readable label for each criterion (`lib/matching/describe.ts`). Writes go through `lib/actions/*`, which turn API errors a user can act on into form messages (`callApi` in `lib/actions/helpers.ts`).

A campaign has six tabs: **Results** (charts: match split, funnel, per-criterion pass rates, trend across runs, score distribution, top states, data issues), **Profiles** (the matched profiles as a table or board, with the Export popup and Send email), **Email** (sending status, opens/clicks/answers per person and per step, pause/resume/cancel), Criteria, Content and Logs. A profile opened from a campaign stays under `/campaigns/[id]/profiles/[profileId]`, so "back" returns to that campaign. Chart fills live in `config/chart-colors.ts`; chart components in `components/charts/`.

Forms on "new" and "edit" pages are wrapped in `components/forms/fresh-on-return.tsx`, because Next keeps a visited page alive in the background: without it a wizard would reopen showing the last campaign.

## Campaign email comes from the API

`lib/api/email.ts`, `lib/data/email.ts` and `lib/actions/email.ts` (components in `components/email/`):

- **Send email** on the Profiles tab starts the campaign's drip sequence (or its single template) for the ticked rows or everyone in the current tab. The dialog shows the sequence by day and a sandboxed preview of step 1. Nobody is emailed twice; "Run matching" never sends email.
- **Test mode** (the API's default outside production): only test profiles receive email, and every screen that sends says so.
- The **Email** tab shows totals (rates count people), a per-step funnel and a server-paginated recipients table; a row opens that person's step timeline.
- Templates (with optional Interested / Not interested buttons) and drip sequences are edited under Content and stored by the API.

## Sync & Logs comes from the API

The Sync & Logs page shows real Zoho syncs from `recruiting-backend` (`lib/api/sync.ts`, `lib/data/sync.ts`, `components/sync/`):

- **Run sync** starts a sync or a preview (nothing saved) in the background on the server; viewers can't start one.
- **Schedule** (admins): daily or weekly at a time and time zone, switched on and off from the card. The server runs it, even when nobody is signed in.
- While a sync runs the page refreshes every 3 seconds to show its progress, and the top bar shows "Syncing…".
- The campaign Logs tab and the Overview show real matching runs and syncs.

## Sign-in, team and roles

Email and password, no third-party sign-in. People live in the backend (`team_users`); the frontend calls it through `lib/api/users.ts`.

- **First admin:** added to the database by the backend migration `20261130010000_seed_admin` (`npm run db:deploy`): `admin@example.com` / `RES@admin`. Until that default password is changed, every page sends the admin to **Account** (`/account?required=1`) and other actions are refused.
- **Inviting people:** Settings → Users & Roles → **Invite people** (admins). The person gets an email with a link (`/invite/<token>`, 7 days) and chooses their own password; no password is ever shown or sent. Where emails are only logged (development), the dialog shows the link to copy instead. An address whose domain doesn't exist or takes no email is refused under the email field, and nothing is sent. The same address gets at most one invitation email per 15 minutes; sooner, the dashboard says how long to wait. Admins can resend or cancel an invitation, revoke access (signs the person out everywhere) and restore it.
- **Forgot password:** `/forgot-password` sends a reset link (`/reset-password/<token>`, 60 minutes) only to people an admin invited; the page always answers the same way.
- **Sessions** are HTTP-only cookies signed with HMAC-SHA-256 holding `{ sub, ver, exp }` (`lib/auth/session-token.ts`), valid for 12 hours. `proxy.ts` only checks the signature; `getCurrentUser()` confirms the user and session version with the backend once per request, and every data read goes through it. Changing a password, a reset, a revoke or "Sign out of all other devices" bumps the version, which ends the other sessions at once.
- **Roles:** `lib/auth/permissions.ts` is the matrix (admin, recruiter, viewer). Every server action and the export route check it on the server; the UI hides what a role can't use (`useCan` / `<Can>` from `components/auth/permissions-provider.tsx`). Settings are admin-only.
- **Set `AUTH_SECRET`** in every deployed environment (Vercel, VPS), e.g. `openssl rand -base64 32`. Production refuses to run without one of at least 32 characters; development without it uses a random secret per `next dev` process, so a restart signs everyone out.
- **`TRUSTED_IP_HEADER`**: the header your reverse proxy sets to the client address, sent to the backend for its sign-in rate limits (`x-real-ip` behind nginx; `x-forwarded-for` uses only its last hop). Unset: no IP is sent.

## Starter data

Campaigns, presets and search boxes start empty and are saved in the API's database.
