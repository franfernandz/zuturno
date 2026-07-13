# Slice QA Report

**Slice:** 07 — Public Discovery

**Status:** PASS

---

## Functional QA

**PASS:**
- Landing page (`/`) — Shows hero, description, CTAs, header nav, footer
- Commerce search (`/search`) — GET form searches commerces by name/city/state/country; results as linked cards with name, description, location; empty state for no results
- Commerce public page (`/[slug]`) — Shows commerce name, description, location, contact info; lists active services with duration and price; lists active professionals with category and assigned service tags; empty states for both sections
- Search results link to `/[slug]` — Navigation path works end-to-end
- Non-existent slug triggers `notFound()` — 404 page

---

## Architecture QA

**PASS:**
- Public discovery isolated — `searchCommerces` in its own `discovery` domain
- Reuses existing domain queries — `getCommerceBySlug`, `getServicesByCommerce`, `getProfessionalsByCommerce` (no duplication)
- Public layout in `(public)` route group — shared header/footer without affecting dashboard
- Landing page in root — independent layout, no auth dependency
- No server actions — public pages are read-only (GET search, server components)
- Proxy unaffected — `/search` and `/[slug]` pass through without auth checks
- 0 new dependencies

---

## Business Rules QA

**PASS:**
- Only active services shown on public page — filtered by `service.active === true`
- Only active professionals shown on public page — filtered by `professional.active === true`
- Search returns limited public fields — no `owner_id`, notification prefs, or internal data exposed
- Search respects commerce visibility — all commerces are searchable (no soft-delete or visibility toggle exists yet)
- Slug collision avoidance listed in blockers.md — reserved paths: login, signup, reset-password, update-password, auth, dashboard, search, _not-found, favicon.ico

---

## Edge Cases QA

**PASS:**
- Empty search query — no API call made (returns `[]` early)
- No results for query — shows "No businesses found" message
- Commerce with no services — shows "No services available yet"
- Commerce with no professionals — shows "No professionals listed yet"
- Commerce with no location — location line hidden (conditional rendering)
- Commerce with no contact info — contact section hidden (conditional rendering)
- Non-existent slug — returns 404 via `notFound()`
- SQL injection in search query — `sanitizeLike` strips `%`, `_`, `.`, `(`, `)` characters that could break Supabase `.or()` filter syntax
- Large search query — limited to 20 results server-side
- Missing fields (description, city, etc.) — handled via conditional rendering

---

## Required Fixes

1. ✅ **Search query sanitization** — `searchCommerces` now sanitizes the query string to remove `%`, `_`, `.`, `(`, `)` characters before passing to Supabase `.or()` filter, preventing filter injection
2. ✅ **Unused import removed** — `Button` import removed from `(public)/layout.tsx`

---

## Approval

**APPROVED** — Slice 07 ready. Proceed to Slice 08 (Booking Engine).
