# Slice QA Report

**Slice:** 04 — Services Engine

**Status:** PASS

---

## Functional QA

**PASS:**
- Create service — `saveService` handles INSERT, form with all fields
- List services — `ServiceList` fetches and renders cards
- Read service by ID — `getServiceById()` for single fetch
- Update service — Edit button on each card opens inline `ServiceForm` in edit mode, `saveService` handles UPDATE
- Delete service — Delete button on each card triggers `deleteService`
- Duration — `duration_minutes` field, validated >= 1 server-side
- Buffers — `buffer_before_minutes`, `buffer_after_minutes`, validated >= 0 server-side
- Pricing — `price` field, validated as valid number server-side
- Activation — Toggle button switches `active` state, badge reflects it
- Empty state — Service list shows "No services yet" when empty

---

## Architecture QA

**PASS:**
- Domain boundary respected — all code under `src/domains/services/`
- No logic in components — server actions handle all mutations
- No dispersed queries — all DB reads in `lib/get-services.ts`
- Uses infra layer — `createClient` from `@/infra/supabase/server`, `logger` from `@/infra/logging/logger`
- Ownership verification — all server actions verify the service's commerce belongs to the authenticated user before mutating (defense-in-depth beyond RLS)
- Components follow established patterns — `useActionState`, async server components, Chakra UI styling

---

## Business Rules QA

**PASS:**
- Duration >= 1 minute — validated server-side
- Name required — validated server-side
- Buffers default to 0 and must be non-negative — validated server-side
- Price optional and must be valid number — validated server-side
- Active defaults to true — DB schema default
- Service scoped to commerce — `commerce_id` required, ownership verified

---

## Edge Cases QA

**PASS:**
- Empty name — caught by validation
- Zero/NaN duration — caught by validation
- Negative buffers — caught by server-side validation (`bufferBefore < 0 || bufferAfter < 0`)
- Invalid price — `isNaN()` check prevents NaN insertion
- Empty service list — renders "No services yet"
- SQL injection — Supabase client parameterizes queries
- XSS — JSX escapes rendered content
- Toggle/delete errors — displayed in ServiceCard via `state?.error`
- Unauthenticated access — all actions check `user` and return early
- Commerce ownership — all actions verify `commerce.owner_id === user.id`

---

## Required Fixes

All issues from initial audit were fixed:

1. ✅ Server-side non-negative buffer validation added
2. ✅ Server-side valid price validation added (`isNaN` check)
3. ✅ Ownership verification added in `saveService`, `toggleService`, `deleteService`
4. ✅ Toggle and delete errors displayed in `ServiceCard`
5. ✅ Delete button wired to `deleteService` action in `ServiceCard`
6. ✅ Edit button opens inline `ServiceForm` in edit mode with `onSuccess` callback

---

## Approval

**APPROVED** — Slice 04 ready. Proceed to Slice 05 (Professionals Engine).
