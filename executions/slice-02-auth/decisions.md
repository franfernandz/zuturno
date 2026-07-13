# Slice 02 — Auth Core · Decisions

---

### D1. Server Actions over API routes
- **Context**: All auth operations use Next.js Server Actions (`"use server"` in action files) rather than REST API routes.
- **Rationale**: Server Actions are the idiomatic Next.js pattern for form mutations. They avoid building an API layer for auth, reduce boilerplate, and work directly with form elements.
- **Impact**: Auth logic lives in `src/domains/auth/actions/`. No API routes needed for signup/login/logout.

### D2. `useActionState` for form state management
- **Context**: Login, Signup, ResetPassword forms use React 19's `useActionState` hook.
- **Rationale**: Provides built-in pending state (`pending`) and returns the server action result. Eliminates the need for manual `useState`/`useTransition` in forms.
- **Impact**: Form components are ~30 lines each. Error display is declarative.

### D3. `useFormStatus` for logout instead of `useActionState`
- **Context**: The LogoutButton uses `useFormStatus` in a child component because the `logout` action uses `redirect()` (never returns state).
- **Rationale**: `useActionState` expects actions that return state. Since `logout` always redirects (throws internally), `useFormStatus` is the correct tool for loading state.
- **Impact**: Slightly more verbose (child SubmitButton component), but type-safe.

### D4. Proxy (middleware) route protection + layout-level guard
- **Context**: Two-layer auth protection: proxy.ts handles URL-level redirects, dashboard layout calls `requireUser()` server-side.
- **Rationale**: Proxy prevents unauthenticated users from ever loading dashboard pages (saves bandwidth). Layout guard is a safety net in case the proxy doesn't match (e.g., new routes added). Defense in depth.
- **Impact**: Slight overhead of two auth checks per dashboard request, but negligible.

### D5. PKCE callback route for email flows
- **Context**: `src/app/auth/callback/route.ts` handles the `?code=xxx` parameter from Supabase email redirects.
- **Rationale**: Supabase sends confirmation and password reset emails with a PKCE code. This route exchanges the code for a session, then redirects to the appropriate next page.
- **Impact**: One route handler covers both email confirmation and password reset flows.

### D6. `updateSession` returns user data
- **Context**: Modified `infra/supabase/middleware.ts` to return `{ response, user }` instead of just `NextResponse`.
- **Rationale**: The proxy needs to know whether the user is authenticated to make routing decisions. Previously it would have to call `getUser()` again after `updateSession`.
- **Impact**: Backward-compatible — existing callers that only use the response tuple just need to destructure.

### D7. Auth domain encapsulates all auth logic
- **Context**: Everything auth-related lives in `src/domains/auth/` — actions, components, lib.
- **Rationale**: Domain-first architecture. The rest of the app imports from `@/domains/auth` rather than calling Supabase directly.
- **Impact**: Other domains (commerce, booking) never import Supabase auth directly. Auth can be swapped without touching other domains.
