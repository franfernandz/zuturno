# Slice QA Report

**Slice:** 06 — Availability Engine

**Status:** PASS

---

## Functional QA

**PASS:**
- Weekly rules CRUD — `saveRule` creates rules (INSERT), `getRulesByCommerce` fetches all, delete button via `deleteRuleForm` removes
- Blocked times CRUD — `saveBlockedTime` creates blocks, `getBlockedTimesByCommerce` fetches all, delete button via `deleteBlockedTimeForm` removes
- Slot computation — `computeAvailableWindows` filters rules by day of week, builds time windows, subtracts blocked times (pure function)
- Slot slicing — `sliceIntoSlots` divides windows into discrete intervals of given `durationMinutes` (pure function)
- Availability calculation — `getAvailableSlots` fetches data + computes slots for a professional/date/duration
- Empty state — Weekly rules list shows "No availability rules yet"; blocked times list shows "No blocked times yet"
- Server-side validation — start < end time for rules, start < end datetime for blocked times, day_of_week 0-6, name required
- Ownership verification — all actions chain: rule/blocked → professional → commerce → authenticated user

---

## Architecture QA

**PASS:**
- Domain boundary respected — all code under `src/domains/availability/`
- No logic in components — server actions handle all mutations
- No dispersed queries — all DB reads in `lib/get-rules.ts`, `lib/get-blocked-times.ts`
- Pure computation isolated — `computeAvailableWindows` and `sliceIntoSlots` are side-effect-free, no Supabase dependency
- Uses infra layer — `createClient` from `@/infra/supabase/server`, `logger` from `@/infra/logging/logger`
- Ownership verification in every action — rule → professional → commerce → owner chain (defense-in-depth)
- Cross-domain references — imports `Professional` type from `@/domains/professionals` and `getProfessionalsByCommerce` (correct boundary crossing)
- Follows established patterns — `useActionState` for forms, async server components for lists, Chakra UI
- "No mezclar con booking" respected — compute-slots.ts is pure, importable by any domain without coupling

---

## Business Rules QA

**PASS:**
- Day of week restricted to 0-6 — validated server-side + DB check constraint
- Start time must precede end time — validated server-side (string comparison for HH:mm, Date comparison for datetime-local)
- Professional must exist — verified via DB lookup in all actions
- Rules and blocked times scoped to professional — `professional_id` required, ownership verified through chaining
- Availability computed per-professional per-date — correct day-of-week filtering
- Blocked times correctly subtracted — `subtractBlockedFromWindows` clips overlapping intervals
- Multiple rules per day supported — e.g., 9-12 and 13-17 for lunch break
- Cascade delete — DB-level `on delete cascade` from professional to rules + blocked times

---

## Edge Cases QA

**PASS:**
- Empty professional selector — server validates existence
- Invalid day_of_week — caught by `isNaN` + range check
- Missing start/end time — caught by validation
- start_time >= end_time — caught by `startTime >= endTime` comparison
- No professionals in commerce — form shows dropdown with no options, server returns error on submit
- No services in commerce — page still renders (professionals can have availability without services)
- Empty rules list — renders empty state message
- Empty blocked times — renders empty state message
- Non-existent rule delete — returns "Rule not found" via `state?.error`
- Blocked times overlapping date boundaries — `subtractBlockedFromWindows` clips partial overlaps correctly
- Multi-day blocked times — correct overlap detection in `computeAvailableWindows` via `filter` after mapping to Date
- Unauthenticated access — all actions check `user` and return early
- SQL injection — Supabase client parameterizes queries
- XSS — JSX escapes rendered content

---

## Required Fixes

1. ✅ Corrected `getBlockedTimesByDateRange` overlap query — was using `start_datetime >= ? AND end_datetime <= ?` (strict containment), changed to `start_datetime < ? AND end_datetime > ?` (overlap detection). This function is currently unused by the page but exposed as a public API.

---

## Approval

**APPROVED** — Slice 06 ready. Proceed to Slice 07 (Public Discovery).
