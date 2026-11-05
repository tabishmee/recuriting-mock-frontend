# Recruiting Engagement System (frontend)

The internal campaign platform. Admins build structured campaigns (criteria with Required/Preferred rules, nested AND/OR groups and Gorilla Search-style search boxes) that sort synced contractor profiles into **Strong Match**, **Possible Match** and **Not Currently Qualified**.

This build runs on **mock data only**. The data layer is shaped so the PostgreSQL + Zoho Analytics backend can replace it without touching components.

```bash
npm install
npm run dev        # http://localhost:3000 (redirects to /overview; /login shows the mocked sign-in)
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
    campaigns/[id]/(tabs)/      results · criteria · content · logs (shared header + tabs)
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
  mock/                         Seeded faker generators + fixtures + in-memory store
  matching/                     evaluate.ts (pure) + describe, rules, tree helpers, tests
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
- **Filter presets** are saved, reusable criteria (`/filter-presets`). Start a campaign from one (`/campaigns/new?preset=<id>`) or load one inside any criteria builder. Campaigns copy the criteria, so editing or deleting a preset never changes a campaign; "Used in" counts campaigns whose criteria are logically identical (`criteriaSignature`).
- **One matching path.** `lib/matching/evaluate.ts` is used by the builder's live estimate (server action), the campaign results, the exports and the profile detail. Tests live next to it.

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

The Profiles list and detail pages read real synced data from `recruiting-backend` (Zoho Analytics → Neon Postgres). Everything else still runs on mock data.

- `lib/api/client.ts` is a small fetch client with request/response interceptors, error mapping (`ApiError`) and zod-validated responses. `lib/api/server.ts` configures it (API key, request id, 15 s timeout, slow-call warnings) and is server-only, so the key never reaches the browser.
- `lib/api/profiles.ts` defines the endpoints; `lib/data/profiles.ts` is still the only thing pages call.
- Settings: `API_BASE_URL` (default `http://localhost:4000/api/v1`) and `API_KEY` (only when the backend requires one). Set both in the deployment environment, not in committed files.
- Run the backend (`npm run dev` in `recruiting-backend`) before opening the Profiles page locally.
- **Columns:** the picker lists every column from `GET /profiles/columns`; up to 7 are shown at once (plus Profile). The choice is remembered per browser (`localStorage`, `profiles.columns.v1`).
- **Advanced filters:** the right-hand panel filters on any column (value lists load on demand through a server action). Applied filters live in the URL as `?filters=[...]` and show as removable chips.
- **Caching:** profile data functions use `"use cache"` (pages about a minute, reference data a few minutes); the backend caches too.

## Sync & Logs comes from the API

The Sync & Logs page shows real Zoho syncs from `recruiting-backend` (`lib/api/sync.ts`, `lib/data/sync.ts`, `components/sync/`):

- **Run sync** starts a sync or a preview (nothing saved) in the background on the server; viewers can't start one.
- **Schedule** (admins): daily or weekly at a time and time zone, switched on and off from the card. The server runs it, even when nobody is signed in.
- While a sync runs the page refreshes every 3 seconds to show its progress, and the top bar shows "Syncing…".
- The campaign Logs tab and the Overview still use demo matching runs.

## Swapping the mock repositories for the real API

Components and pages only import from `lib/data/*` (reads) and `lib/actions/*` (writes). They never import `lib/mock`.

1. **Replace each repository body.** Every function is already `async` and returns the final typed shape, for example `getProfiles({ page, pageSize, filters, sort }) → { rows, total, page, pageSize }`. Swap the `readDb(...)` / `writeDb(...)` call for a `fetch` to the API or a database query, and keep the signature. A sketch:

   ```ts
   // lib/data/profiles.ts
   export async function getProfiles(query: ProfileQuery): Promise<Page<ProfileListItem>> {
     const response = await fetch(`${API_URL}/profiles?${toSearchParams(query)}`, { cache: "no-store" });
     return pageSchema(profileListItemSchema).parse(await response.json()); // validate with the existing zod schemas
   }
   ```

2. **Move matching to the backend when ready.** `evaluateProfile` is pure, so the API can run the same logic (or a SQL equivalent) and return `CampaignResultRow`s. Until then, `lib/data/matching-service.ts` evaluates in memory and caches per criteria tree.
3. **Remove the mock seam.** Delete `lib/mock/` and `lib/data/db.ts`. Change `lib/utils/clock.ts` to return `new Date()`; the mock world is pinned to a fixed instant so relative times stay deterministic.
4. **Auth.** Move the `credentials` map into a `user_credentials` table (password hash, `must_change`, `uses_default_password`). `lib/data/auth.ts` is the only file that reads it.

Server actions already validate their input with the same zod schemas the forms use, so they need no changes.

## Sign-in

Email and password, no third-party sign-in.

- **First admin:** `config/auth.ts` defines the default administrator (`admin@example.com` / `RES@admin`). Sign in with it, then change the password from **Account** (user menu → Account & password). A red banner shows on every page until you do. Before going live, move this password out of source control.
- **Inviting people:** Settings → Users & Roles → **Invite user** creates the account and shows a one-time temporary password to share. On first sign-in the person must choose their own password before they can open any other page. Admins can **Reset password** for anyone else the same way.
- **Passwords** are hashed with scrypt (`lib/auth/password.ts`); new ones need 8+ characters with upper and lower case letters and a number. Five failed attempts lock an email for 15 minutes.
- **Sessions** are HTTP-only cookies signed with HMAC-SHA-256 (`lib/auth/session-token.ts`), valid for 12 hours. `proxy.ts` redirects signed-out visitors to `/login` (API calls get 401); server actions re-check the user, and admin-only actions check the role.
- **Set `AUTH_SECRET`** in every deployed environment (Vercel, VPS), e.g. `openssl rand -base64 32`. Without it a development secret is used and a warning is logged.

## Mock data

Seeded with `@faker-js/faker`, so it's identical on every boot: 2,000 profiles (US/CAN contractors with services, clients, statuses and about 24% carrying data-issue flags such as `name@@company.com`), 6 campaigns across all four types (CORE Storm Response has both matching options on), 7 filter presets, 4 search boxes, 3 email templates, 3 question sets, 2 drip sequences and 20 sync/matching runs. Edits made in the UI persist in memory until the server restarts.

Out of scope by design: free-text / natural-language search, a sales dashboard, and actually sending email.
