# Slice QA Report

**Slice:** 03 — Commerce Core

**Status:** PASS ✅

---

## Functional QA

**PASS:**
- **Commerce creation**: `createCommerce` action inserts into `commerces` table with slug, redirects to settings
- **Slug generation**: `generateSlug()` slugifies name, checks DB uniqueness, appends random 4-char suffix on collision, falls back to timestamp after 10 retries
- **Profile config**: `ProfileForm` + `updateProfile` — name (required) + description (textarea), pre-filled from existing commerce
- **Contact data**: `ContactForm` + `updateContact` — email, phone, website
- **Location data**: `LocationForm` + `updateLocation` — address, city, state, postal code, country, lat/lng with 2-col grid
- **Branding**: `BrandingForm` + `updateBranding` — logo URL + color picker (default `#18181b`)
- **Notification preferences**: `NotificationsForm` + `updateNotifications` — email + SMS toggle checkboxes with descriptions

**FAIL:** None

---

## Architecture QA

**PASS:**
- Commerce domain fully isolated in `src/domains/commerce/` — types, lib, actions, components
- No other domain imports from commerce (zero cross-domain coupling)
- Commerce domain does not import auth domain — uses `supabase.auth.getUser()` via infra layer
- All Supabase calls go through `infra/supabase/server.ts` — no direct client usage
- Forms are pure UI — no business logic outside actions
- Server actions are the single entry point for all mutations
- Settings page verifies ownership via slug match against authenticated user

**FAIL:** None

---

## Business Rules QA

**PASS:**
- No business rules to validate (PRODUCT.md and BUSINESS_RULES.md are empty)

**FAIL:** None

---

## Edge Cases QA

**PASS:**
- **Empty commerce name**: Caught by validation (`!name || name.trim().length === 0`), returns error to form
- **Existing commerce → create page**: `getCommerceByOwner()` returns existing → redirect to settings
- **Wrong slug in settings URL**: `commerce.slug !== slug` → `notFound()`
- **Slug collision after 10 retries**: Falls back to `${base}-${Date.now()}`, always unique
- **Duplicate slug race condition**: DB unique constraint catches it, error returned to form
- **Double-click create**: `pending` disables button, prevents double-submit
- **Invalid lat/lng**: `parseFloat("abc")` returns `NaN`, caught by `Number.isNaN()` → stored as `null`
- **Notifications both unchecked**: Both `false` persisted — valid state
- **Color picker empty**: Defaults to `#18181b` via `defaultValue` in form
- **Dashboard without commerce**: Shows "Create commerce" prompt with link to `/dashboard/commerce/new`
- **All update actions**: Use `revalidatePath()` to refresh settings page after save

**FAIL:** None

---

## Regression Check

**PASS:**
- Slice 01 files untouched
- Slice 02 auth domain untouched
- Proxy unchanged (still checks `/dashboard` prefix)
- Dashboard layout updated but fully backward-compatible (still requires auth, still shows logout)
- Auth domain `requireUser()` still used in dashboard layout

**Architecture change**: `(dashboard)` route group → `dashboard/` folder
- Routes now correctly use `/dashboard/` prefix
- Proxy protection works correctly for all dashboard routes
- No URL conflicts

---

## Design Consistency

**PASS:**
- Same `useActionState` pattern as auth forms
- Same error display (red-600, role="alert")
- Same Tailwind zinc palette and spacing
- Same barrel export pattern in `src/domains/commerce/index.ts`
- Same server action pattern (`"use server"`, supabase client, logger, redirect/revalidate)

---

## Bugs Found & Fixed During Audit

**Minor:** `parseFloat("abc")` returns `NaN` which would be stored in the DB.

The location action had:
```ts
latitude: latitude ? parseFloat(latitude) : null
```
If user typed "abc" in a coordinate field, `parseFloat("abc")` returns `NaN`. Since `"abc"` is truthy, `NaN` was passed to Supabase.

**Fix:** Added `parseCoord()` helper:
```ts
function parseCoord(value: string): number | null {
  if (!value) return null;
  const parsed = parseFloat(value);
  return Number.isNaN(parsed) ? null : parsed;
}
```

---

## Required Fixes

None (bug fixed during audit).

---

## Approval

**APPROVED** ✅
