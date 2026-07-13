# Slice QA Report

**Slice:** 02 — Auth Core

**Status:** PASS ✅

---

## Functional QA

**PASS:**
- Signup: `supabase.auth.signUp()` called, redirects to `/dashboard`
- Login: `supabase.auth.signInWithPassword()` called, redirects to `/dashboard`
- Logout: `supabase.auth.signOut()` called, redirects to `/login`
- Password recovery: `resetPasswordForEmail()` sends email with PKCE redirect to `/auth/callback?next=/update-password`; `updateUser()` sets new password
- Route guards: `requireUser()` in dashboard layout redirects to `/login` if no session
- Proxy: protects `/dashboard` from unauthenticated; redirects auth pages to `/dashboard` when authenticated
- Public routing: `/`, `/login`, `/signup`, `/reset-password`, `/auth/callback` accessible without auth
- Private routing: `/dashboard` blocked without auth (redirect to `/login`)

**FAIL:** None

---

## Architecture QA

**PASS:**
- Auth domain fully encapsulated in `src/domains/auth/` — actions, components, lib
- No other domain imports from auth (zero cross-domain coupling)
- Auth pages in `(auth)` route group — clean URL separation from public and dashboard
- Dashboard layout imports `requireUser()` from auth domain — does not call Supabase directly
- Proxy delegates to `infra/supabase/middleware.ts` — routing logic is separate from auth logic
- All Supabase calls go through `infra/supabase/` wrappers — no direct client usage in domains
- Shared components (Button, Input) reused in auth forms — no duplication
- Server actions are the single entry point for auth mutations — no API routes

**FAIL:** None

---

## Business Rules QA

**PASS:**
- No business rules to validate (PRODUCT.md and BUSINESS_RULES.md are empty)

**FAIL:** None

---

## Edge Cases QA

**PASS:**
- Invalid login credentials: Caught by Supabase, `{ error: error.message }` returned, displayed with `role="alert"`
- Signup with existing email: Caught by Supabase, error displayed in form
- Recovery with non-existent email: Supabase returns success (no email enumeration), form shows confirmation
- Expired session: `getUser()` returns `null` in proxy → redirect to `/login`
- Expired callback code: `exchangeCodeForSession()` returns error → redirect to `/login?error=Unable to verify email`
- Callback without code param: Redirects to `next` destination (`/dashboard` by default) — proxy will re-check auth
- Double-click submit: `useActionState` provides `pending`, Button disabled when loading
- Logout after session expiry: `signOut()` may fail, action still redirects to `/login`
- Direct URL `/dashboard` without auth: Proxy catches → redirect to `/login`

**FAIL:** None

---

## Regression Check

**PASS:**
- Slice 01 files untouched: `src/app/layout.tsx`, `error.tsx`, `loading.tsx`, `not-found.tsx`, `page.tsx`, globals.css, all shared components
- `src/infra/supabase/middleware.ts` return signature changed from `NextResponse` to `{ response, user }` — backward compatible, all callers updated
- All route groups intact: `(public)`, `(auth)`, `(dashboard)`
- `src/proxy.ts` updated but config/matcher unchanged
- Build: zero errors
- Lint: zero errors

---

## Design Consistency

**PASS:**
- Server Actions pattern matches Next.js 16 conventions
- `useActionState` for form state (React 19 idiomatic)
- Same Tailwind design tokens from Slice 01 (zinc palette, same border-radius, spacing)
- Same import patterns: `@/shared/components/*`, `@/infra/*`, `@/domains/*`
- Same error display style (red-600 text, role="alert")
- Same barrel export pattern in `src/domains/auth/index.ts`

---

## Bugs Found & Fixed During Audit

**Critical:** Proxy blocked `/auth/callback` for unauthenticated users (line 25-27).

The proxy had:
```ts
if (!user && isCallbackPage) {
  return NextResponse.redirect(new URL("/login", request.url));
}
```

This broke both **password reset** and **email confirmation** flows — users arriving from Supabase emails have no session yet. The PKCE code exchange happens inside the callback handler itself.

**Fix:** Removed the callback restriction from proxy. The callback handler already handles errors:
- Missing code → redirect to `next` destination (proxy re-checks auth)
- Invalid code → redirect to `/login?error=Unable to verify email`

---

## Required Fixes

None (critical bug already fixed during audit).

---

## Approval

**APPROVED** ✅
