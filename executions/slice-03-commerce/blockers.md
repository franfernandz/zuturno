# Slice 03 — Commerce Core · Blockers

---

**Status**: No blockers encountered.

---

## Notes

1. **DB schema not applied**: The `commerces` table must be created in Supabase before any commerce action works. See `executions/slice-03-commerce/output.md` for the expected DDL. Without this table, all commerce actions will throw Supabase 404 errors.

2. **Route group restructure**: The initial `(dashboard)` route group was replaced with a real `dashboard/` folder. This means the Slice 01 architecture for route groups needs updating — `(dashboard)` no longer exists. Only `(public)` and `(auth)` remain as route groups.

3. **No RLS policies defined**: The code assumes the `commerces` table has RLS policies allowing:
   - `INSERT` where `owner_id = auth.uid()`
   - `SELECT` where `owner_id = auth.uid()`
   - `UPDATE` where `owner_id = auth.uid()`
   
   Without these policies, all Supabase operations will fail with 401 errors.

4. **Slug uniqueness**: `generateSlug()` relies on the `commerces` table having a unique constraint on `slug`. This must be created in the database.
