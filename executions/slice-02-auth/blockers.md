# Slice 02 — Auth Core · Blockers

---

**Status**: No blockers encountered.

---

## Notes

1. **`useActionState` signature**: React 19's `useActionState` expects the action to receive `(prevState, formData)` parameters. Initial implementation passed only `formData`. Fixed by updating all server actions to the `(prevState, formData)` signature. This is a common pitfall when migrating from raw `formAction` to `useActionState`.

2. **`useActionState` + `redirect()` incompatibility**: Actions that call `redirect()` (which throws internally) cannot be used directly with `useActionState` because TypeScript expects a return type matching the state. The `logout` action uses `useFormStatus` instead.

3. **`requireUser()` type narrowing**: `redirect()` throws internally but TypeScript doesn't narrow the return type. Added `throw new Error("redirect")` after `redirect()` call to satisfy TypeScript that the function never returns `null`.

4. **Supabase credentials required**: The proxy and all auth flows depend on `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` being set. Without these, `assertEnv()` will throw. The app is not runnable without a Supabase project configured.

5. **Email flows untestable without email provider**: Password reset and signup email confirmation depend on Supabase's email service being configured. These flows cannot be fully verified in development without a configured email provider.
