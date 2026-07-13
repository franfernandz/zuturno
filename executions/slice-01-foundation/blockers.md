# Slice 01 — Foundation · Blockers

---

**Status**: No blockers encountered.

## Notes

1. **Next.js 16 proxy convention**: The `middleware.ts` convention was deprecated in Next.js 16 in favor of `proxy.ts`. The build warned about this on first attempt. Resolved by renaming the file and updating the export to `export async function proxy(...)`.

2. **Supabase credentials**: `assertEnv()` will throw at runtime if `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, or `SUPABASE_SERVICE_ROLE_KEY` are not set. These are required before running the application. No default values exist.

3. **Empty product docs**: `docs/PRODUCT.md`, `docs/DOMAIN_MAP.md`, `docs/DB_SCHEMA.md`, `docs/BUSINESS_RULES.md`, and `qa/QA_PROTOCOL.md` are empty. Domain structure was inferred from ROADMAP.md slice breakdown and the project name "Zuturno" (turno management). This may need alignment once those docs are populated.

4. **No git history**: The project directory is not a git repository (existing `.git` from `create-next-app` was in the temp directory and was not moved). Recommend initializing git at end of Slice 01 or start of Slice 02.
