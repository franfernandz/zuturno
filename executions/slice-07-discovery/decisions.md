# Slice 07 — Public Discovery · Decisions

---

### D1. Separate discovery domain for public search

- **Context**: Public search is a different concern from commerce management — it reads limited public fields and doesn't need ownership checks.
- **Rationale**: A minimal `discovery` domain with a single search function keeps concerns clean. The public commerce page reuses existing `getCommerceBySlug`, `getServicesByCommerce`, and `getProfessionalsByCommerce` from their respective domains.
- **Impact**: Search queries return only public-safe fields (no internal data like `owner_id`, notification prefs). The commerce public page filters `active: true` to only show bookable services and professionals.

### D2. GET form for search (method="GET")

- **Context**: The search page uses `method="GET"` on the form, making search queries part of the URL.
- **Rationale**: Makes search results shareable/bookmarkable. Query is read from `searchParams` in the server component.
- **Impact**: No server action needed for search — it's a simple server component that reads URL params.

### D3. `/[slug]` for commerce public pages

- **Context**: Commerce public pages live at the root level `/[slug]`.
- **Rationale**: Short, clean URLs for public sharing (e.g., `/my-barbershop`). No conflict with existing routes since auth pages (`/login`, `/signup`, etc.) are in `(auth)` group and `/dashboard` is protected.
- **Impact**: The `(public)` route group ensures public layout (header + footer) is applied. The root landing page `/` remains outside the group with its own layout.

### D4. Only active services and professionals shown

- **Context**: The commerce public page filters `services.active === true` and `professionals.active === true`.
- **Rationale**: Inactive services/professionals should not be bookable by customers. This matches the toggle actions created in slices 04 and 05.
- **Impact**: Simple array filter on the full data. The data is already fetched with auth context — no special public access needed since RLS is configured per table.
