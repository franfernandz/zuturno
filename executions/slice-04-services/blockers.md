# Slice 04 — Services Engine · Blockers

---

**Status**: No blockers encountered.

---

## Notes

1. **DB schema not applied**: The `services` table must be created in Supabase before any service action works. See `executions/slice-04-services/output.md` for the expected DDL. Without this table, all service actions will throw Supabase 404 errors.

2. **No RLS policies defined**: The code assumes the `services` table has RLS policies allowing:
   - `INSERT` where `commerce_id` belongs to the authenticated user
   - `SELECT` where `commerce_id` belongs to the authenticated user
   - `UPDATE` where `commerce_id` belongs to the authenticated user
   - `DELETE` where `commerce_id` belongs to the authenticated user

   Without these policies, all Supabase operations will fail with 401 errors.

3. **Edit mode not wired**: The `ServiceForm` accepts an optional `service` prop for pre-filled edit mode, but no edit button exists in the UI yet. The edit flow is structurally ready — hidden input passes `service_id`, `saveService` handles the update — but needs a trigger (e.g., a pencil icon on each `ServiceCard`).

4. **Price type**: Price is stored as `numeric(10,2)` and parsed with `parseFloat`. For production, consider storing as cents (integer) to avoid floating-point precision issues.

5. **No revalidation path detection**: `saveService` and `toggleService` use `revalidatePath(\`/dashboard/commerce/[slug]/services\`)` with a literal slug pattern. If the route structure changes, this path must be updated.
