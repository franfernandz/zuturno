# Slice 05 — Professionals Engine · Blockers

---

**None.**

The domain is fully built. No external dependencies, API integrations, or schema changes beyond the expected `professionals` and `professional_services` tables are required.

Prerequisite before running:
- Execute DDL to create `professionals` and `professional_services` tables in Supabase (see `output.md`).
- Create RLS policies for both tables (SELECT/INSERT/UPDATE/DELETE for authenticated commerce owners based on `commerce_id`).
