# CivicTrack — Frontend

Community Project Transparency Platform for Nepal: every publicly funded project,
contract, payment and ward office, searchable by Province → District →
Local level (palika) → Ward → Former VDC (area).

**Frontend only for now** — pages are driven by a local demo dataset in
`src/data/` (no backend or real API yet). The backend phase will replace these
modules with API calls without changing the pages.

## Run

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build to dist/
npm run preview    # preview the production build
```

## Stack

- Vite + React + TypeScript
- React Router for client-side routing
- Hand-written CSS design system in `src/styles.css`
  (Newsreader for display headings, Public Sans for UI/body, IBM Plex Mono for data)

## Pages / routes

| Route | Page |
| --- | --- |
| `/` | Landing — national hero, search, featured works, process strip, ask-the-ward-office |
| `/projects` | Projects Register — search + cascade filters (province → district → palika → ward, sector, status), paginated table, CSV download of the filtered rows |
| `/contracts/:id` | Contract Detail — hierarchy breadcrumb, facts, payments with vouchers, documents, timeline, ask box, related contracts |
| `/budget` | Budget Map — province list + schematic province tiles + allocation-by-province table |
| `/explorer` | Ward Explorer — cascade finder, featured Ward 7 office, palika directory, "Which palika and ward am I in?" lookup (incl. former VDC names) |
| `/login` | Staff Login — validation with plain-language error state; success opens the staff workspace (demo session, no backend auth yet) |
| `/dashboard` | Staff Dashboard — scope sidebar (Province → District → Palika → Ward), KPIs, sign-off queue, publish-update panel |
| `/staff/contracts` | Staff Contracts — palika contracts with a next action per row |
| `/staff/measurements` | Staff Measurements — measurement entry with live totals/variance, recent measurements |
| `/staff/bills` | Staff Bills & Payments — verification queue, voucher panel, paid-bills ledger |
| `/staff/documents` | Staff Documents — document list with PUBLIC/DRAFT visibility publishing |
| `/staff/questions` | Staff Citizen Questions — inbox + reply publishing (Q&A publish together) |
| `/staff/published` | Staff Published Updates — audit ledger of everything published, incl. corrections |

Staff routes are gated by the backend login when the API is running — demo
accounts: `maharjan@palika.gov.np` / `ward7demo` (Ward Engineer),
`rshrestha@palika.gov.np` / `ward7demo` (Ward Secretary),
`accounts@palika.gov.np` / `ward7demo` (Accounts). If the backend is offline the
login falls back to a local demo session. You can also open a staff URL with
`?staffdemo=1`. Staff actions (publish update,
verify bill, publish reply/document, save measurement) update the in-memory
workspace shared across staff pages — publishing a bill or reply also appears in
Published Updates. The curated demo workspace is Suryabinayak, Ward 7
(`src/data/staff.ts`); changing the sidebar scope to another palika shows the
computed queue for that scope on the dashboard and filters Staff Contracts,
while the other staff pages stay on the Ward 7 demo dataset.

## Demo data (`src/data/`)

- `provinces.ts` — 7 provinces; FY 2081/82 allocations sum to Rs 2,84,60,00,00,000,
  spent Rs 1,92,55,60,00,000 (68%), 12,480 published contracts.
- `palikas.ts` — 18 local levels across all provinces (metros to municipalities).
- `contracts.ts` — 9 curated contracts (incl. the flagship `SBM/2079/W7-014` with
  full payment history) plus a deterministic generated sample (~53 records total)
  so filters, pagination and detail pages work across the country.
- `wards.ts` — Suryabinayak ward list, Ward 7 office details, former-VDC lookup sample.

The register summary strip shows the national published totals (12,480 contracts);
the table itself lists the demo dataset and says so in its footer.

## Backend API

Pages read from the CivicTrack backend (`../civictrack-backend`, Express +
SQLite on port 4317) when it is running — set `VITE_API_URL` to override the
default `http://127.0.0.1:4317/api`. Public pages fetch contracts, budget and
palika data from the API and fall back to the bundled datasets above when it is
unreachable; staff pages sync their workspace from the API after sign-in and
send mutations (publish, verify bill, reply, document visibility, measurement)
to it, so changes persist in the backend database across reloads.

## Photography

Real, CC-licensed photos from Wikimedia Commons (`public/images/`):
K. Dulal (CC BY-SA 3.0), A. Jones (CC BY-SA 2.0), Dept. of Foreign Affairs and
Trade (CC BY 4.0), A. Shrestha (CC BY-SA 4.0) — see the footer credit line.
