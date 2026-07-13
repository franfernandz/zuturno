# Slice 11 — Export Engine

> Completed: 2026-07-03
> Status: ✅ Ready for QA

## Output

### DDL (run in Supabase SQL Editor)

No new tables required. Uses existing `bookings`, `customers`, `professionals`, `services`, `commerces` tables.

### New Files Created

```
src/domains/exports/
├── index.ts
├── types.ts
├── actions/
│   └── export-bookings.ts
├── lib/
│   ├── generate-xlsx.ts
│   └── get-export-data.ts
└── components/
    └── ExportForm.tsx
```

```
src/app/dashboard/commerce/[slug]/exports/
└── page.tsx
```

### Modified Files

- `src/app/dashboard/layout.tsx` — Added "Exports" sidebar link after "Bookings"
- `package.json` — Added `exceljs` dependency

### Architecture

**Page:** `/dashboard/commerce/[slug]/exports` — server component fetches commerce, professionals, services; renders `ExportForm` client component.

**Flow:**
1. User selects date range (quick presets or custom dates) and optional filters (status, professional, service).
2. Clicks "Download XLSX" → server action `exportBookings`.
3. Server action validates auth + ownership → fetches filtered bookings via `getExportData`.
4. `generateXlsx` creates an ExcelJS workbook with styled header row and booking rows.
5. Returns the XLSX buffer as base64 in the action state.
6. Client component `useEffect` triggers a browser download via data URI.

**Design decisions:**
- **D1** Uses `exceljs` for XLSX generation (well-maintained, TypeScript-friendly).
- **D2** Base64 transport: the server action returns the file as base64 in the response, avoiding need for API routes or storage buckets. Suitable for the expected data volume (hundreds to low thousands of bookings).
- **D3** Filters are optional; date range is required (always needs a bounded query).
- **D4** Quick presets (This Week, This Month, Last Month) computed client-side to populate the date inputs before submission.
- **D5** `endDate` is adjusted to `T23:59:59.999Z` server-side to include all bookings on the end date.

### Verification

```bash
npm run build  # PASS — 18 routes
```

### Routes

| Route | Type | Description |
|---|---|---|
| `/dashboard/commerce/[slug]/exports` | Dynamic | Export bookings as XLSX with date range and filters |

### Sidebar

Added "Exports" link after "Bookings" in the dashboard sidebar navigation.
