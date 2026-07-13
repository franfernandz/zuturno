# Slice 02 — Auth Core · Output

> Completed: 2026-07-02
> Status: ✅ Ready for QA

---

## Deliverables

### 1. Auth Domain — Server Actions

| Action | File | Description |
|---|---|---|
| `signup` | `src/domains/auth/actions/signup.ts` | Registers user via `supabase.auth.signUp()`, redirects to `/dashboard` |
| `login` | `src/domains/auth/actions/login.ts` | Authenticates via `supabase.auth.signInWithPassword()`, redirects to `/dashboard` |
| `logout` | `src/domains/auth/actions/logout.ts` | Signs out via `supabase.auth.signOut()`, redirects to `/login` |
| `requestPasswordReset` | `src/domains/auth/actions/reset-password.ts` | Sends reset email via `supabase.auth.resetPasswordForEmail()` |
| `updatePassword` | `src/domains/auth/actions/reset-password.ts` | Updates password via `supabase.auth.updateUser()` |

### 2. Auth Domain — Components

| Component | File | Pattern |
|---|---|---|
| `LoginForm` | `src/domains/auth/components/LoginForm.tsx` | `useActionState` + email/password fields |
| `SignupForm` | `src/domains/auth/components/SignupForm.tsx` | `useActionState` + email/password fields |
| `ResetPasswordForm` | `src/domains/auth/components/ResetPasswordForm.tsx` | Success state renders confirmation message |
| `UpdatePasswordForm` | `src/domains/auth/components/UpdatePasswordForm.tsx` | Shows after user clicks reset link |

### 3. Auth Domain — Library

| Utility | File | Description |
|---|---|---|
| `getUser()` | `src/domains/auth/lib/get-user.ts` | Returns current user or null |
| `requireUser()` | `src/domains/auth/lib/get-user.ts` | Redirects to `/login` if unauthenticated |

### 4. Pages

| Route | Page | Access |
|---|---|---|
| `/login` | `(auth)/login/page.tsx` | Public (redirects to dashboard if authenticated) |
| `/signup` | `(auth)/signup/page.tsx` | Public (redirects to dashboard if authenticated) |
| `/reset-password` | `(auth)/reset-password/page.tsx` | Public |
| `/update-password` | `(auth)/update-password/page.tsx` | Requires recovery session |
| `/auth/callback` | `auth/callback/route.ts` | PKCE code exchange for email confirmations & password reset |

### 5. Session Guards

| Layer | Mechanism |
|---|---|
| **Proxy** (`proxy.ts`) | Redirects unauthenticated users away from `/dashboard` to `/login`; redirects authenticated users away from auth pages to `/dashboard` |
| **Dashboard layout** (`(dashboard)/layout.tsx`) | Calls `requireUser()` server-side before rendering; redirects if no session |
| **Logout button** | `LogoutButton` in sidebar using `useFormStatus` for pending state |

### 6. Route Protection Logic (proxy.ts)

```
Request → proxy()
  ├─ Authenticated + /login|/signup|/reset-password|/update-password
  │    → redirect /dashboard
  ├─ Unauthenticated + /dashboard
  │    → redirect /login
  ├─ Unauthenticated + /auth/callback
  │    → redirect /login
  └─ All other requests
       → pass through
```

---

## Verification

- `npm run build` — ✅ Compiles & typechecks
- `npm run lint` — ✅ No errors
- All routes registered: `/`, `/login`, `/signup`, `/reset-password`, `/update-password`, `/auth/callback`
