# Slice 06 — Availability Engine · Blockers

---

**None.**

The domain is fully built. All computation is pure TypeScript — no external APIs or services required.

Prerequisite before running:
- Execute DDL to create `availability_rules` and `blocked_times` tables in Supabase (see `output.md`).
- Create RLS policies for both tables (SELECT/INSERT/UPDATE/DELETE restricted by chaining through `professionals` → `commerces` → `owner_id`, or by service role for the slot computation engine).
