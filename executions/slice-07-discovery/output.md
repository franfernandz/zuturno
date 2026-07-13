# Slice 07 — Public Discovery · Output

> Completed: 2026-07-02
> Status: ✅ Ready for QA

---

## Deliverables

### 1. Discovery Domain (`src/domains/discovery/`)

| File | Function | Description |
|---|---|---|
| `lib/search-commerces.ts` | `searchCommerces(query)` | Searches commerces by name, city, state, or country using `ilike`; returns limited public fields (id, name, slug, description, city, state, country) |

### 2. Landing Page (`/`)

- Header with nav: Search, Sign in, Get started
- Hero: "Turno management, simplified."
- CTAs: "Start free" → `/signup`, "Find a business" → `/search`
- Footer with copyright
- Updated `src/app/page.tsx`

### 3. Commerce Search (`/search`)

- GET form with search input (shareable URLs)
- Results as cards: name, description, location
- Empty state message
- `src/app/(public)/search/page.tsx`

### 4. Commerce Public Page (`/[slug]`)

- Commerce header: name, description, location, contact
- Services section: only active, with name, duration, price
- Professionals section: only active, with name, category, assigned service tags
- Empty states for both
- `src/app/(public)/[slug]/page.tsx`

### 5. Shared Public Layout (`src/app/(public)/layout.tsx`)

- Header with Zuturno logo (links to `/`), nav links
- Footer with copyright
- Shared by all `(public)` routes: `/search`, `/[slug]`, etc.

### 6. Routes

| Route | Page | Access | Description |
|---|---|---|---|
| `/` | `app/page.tsx` | Public | Landing page |
| `/search` | `app/(public)/search/page.tsx` | Public | Commerce search |
| `/[slug]` | `app/(public)/[slug]/page.tsx` | Public | Commerce public profile |

---

## Verification

- `npm run build` — ✅ Compiles & typechecks
- Routes: 14 total (added `/search`, `/[slug]`, updated `/`)
- 0 new dependencies
