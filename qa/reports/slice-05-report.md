# Slice QA Report

**Slice:** 05 — Professionals Engine

**Status:** PASS

---

## Functional QA

**PASS:**
- Create professional — `saveProfessional` handles INSERT, form with name/email/phone/category/service assignments
- List professionals — `ProfessionalList` fetches and renders cards with assigned service tags
- Read professional by ID — `getProfessionalById()` for single fetch
- Update professional — Edit button on each card opens inline `ProfessionalForm`, `saveProfessional` handles UPDATE
- Delete professional — Delete button on each card triggers `deleteProfessional`
- Service assignments — Checkbox list in form, `saveProfessional` syncs `professional_services` (delete + re-insert on update)
- Activation — Toggle button switches `active` state, badge reflects it
- Category mapping — Free-text category field stored and displayed
- Empty state — Professional list shows "No professionals yet" when empty

---

## Architecture QA

**PASS:**
- Domain boundary respected — all code under `src/domains/professionals/`
- No logic in components — server actions handle all mutations
- No dispersed queries — all DB reads in `lib/get-professionals.ts`
- Uses infra layer — `createClient` from `@/infra/supabase/server`, `logger` from `@/infra/logging/logger`
- Ownership verification — all three server actions verify the professional's commerce belongs to the authenticated user before mutating (defense-in-depth beyond RLS)
- Cross-domain reference — imports `Service` type and `getServicesByCommerce` from `@/domains/services` (correct boundary crossing)
- Components follow established patterns — `useActionState`, async server components, Chakra UI styling

---

## Business Rules QA

**PASS:**
- Name required — validated server-side
- Email/phone optional — stored as nullable
- Category is free text — open system, no enum constraints
- Active defaults to true — DB schema default
- Professional scoped to commerce — `commerce_id` required, ownership verified
- Service assignments — sync by delete/re-insert on update; cascade delete on professional removal
- Professional removed from all services on deletion — DB-level `on delete cascade`

---

## Edge Cases QA

**PASS:**
- Empty name — caught by validation
- Missing contact info — renders "No contact info"
- No services in commerce — checkbox section hidden, professional still creatable
- No assigned services — no tags shown in card
- Non-existent professional — all actions return error via `state?.error`
- Unauthenticated access — all actions check `user` and return early
- Commerce ownership — `saveProfessional` verifies commerce belongs to user + professional belongs to that commerce (double verification on update)
- SQL injection — Supabase client parameterizes queries
- XSS — JSX escapes rendered content
- Toggle/delete errors — displayed in ProfessionalCard via `state?.error`

---

## Required Fixes

1. ✅ Ownership verification added on update path in `saveProfessional` — fetches existing professional and verifies `commerce_id` matches form's commerce (already verified as user-owned)

---

## Approval

**APPROVED** — Slice 05 ready. Proceed to Slice 06 (Availability Engine).
