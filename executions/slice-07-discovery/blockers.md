# Slice 07 — Public Discovery · Blockers

---

**None.**

All public pages reuse existing domain queries. No new tables, schema changes, or external APIs required. The search function uses Supabase `ilike` queries which work with any character-based column.

One consideration:
- The `/[slug]` route at root level could conflict with any future root-level routes. If a new route segment is added to the root (outside route groups), ensure the slug doesn't collide with reserved path names. Current reserved paths: `login`, `signup`, `reset-password`, `update-password`, `auth`, `dashboard`, `search`, `_not-found`, `favicon.ico`.
