# Slice 06 — Availability Engine · Decisions

---

### D1. Pure slot computation functions separated from DB

- **Context**: The slice specifies "slot computation" and "availability calculation" as distinct outputs.
- **Rationale**: `computeAvailableWindows` and `sliceIntoSlots` are pure functions with no side effects — they take data in, return data out. This makes them testable, portable, and decoupled from Supabase. The orchestration function `getAvailableSlots` wraps the DB fetches around these pure functions.
- **Impact**: Booking engine (slice 08) can import `computeAvailableWindows` and `sliceIntoSlots` directly without going through Supabase if it already has the data.

### D2. Day-of-week uses JavaScript convention (0=Sunday)

- **Context**: `day_of_week` uses 0=Sunday … 6=Saturday, matching `Date.getDay()`.
- **Rationale**: Avoids conversion when computing availability for a given date. The UI displays friendly names via `DAY_NAMES` / `DAY_FULL_NAMES` constants.
- **Impact**: Slightly less intuitive than ISO weekday for some users, but eliminates an entire class of off-by-one bugs.

### D3. Ownership verification chains through professional → commerce → owner

- **Context**: Availability rules and blocked times reference professionals, not directly commerce. To verify ownership, actions must chain: rule → professional → commerce → owner.
- **Rationale**: Follows the same defense-in-depth pattern from slices 04 and 05. Even though RLS is the primary defense, server-side verification prevents accidental or malicious cross-commerce access.
- **Impact**: Delete actions (`deleteRule`, `deleteBlockedTime`) perform 2-3 DB reads before the actual mutation. Acceptable for an MVP.

### D4. `deleteRuleForm` / `deleteBlockedTimeForm` wrapper actions

- **Context**: Server actions defined with `_prevState` for `useActionState` cannot be used directly as `<form action={...}>` in React 19 (TypeScript requires `void` return). 
- **Rationale**: Wrapper functions that call the canonical action and return `void` provide a clean API for both patterns (client `useActionState` and server-component direct form actions).
- **Impact**: Two exports per delete action. The wrapper pattern can be standardized across the codebase if needed.

### D5. Rules and blocked times per-professional, not per-commerce

- **Context**: Both tables reference `professional_id`, making availability schedules per-professional.
- **Rationale**: Enables different schedules for different professionals (e.g., Jane works Mon-Fri, Bob works Tue-Sat). Commerce-wide rules can be achieved by adding the same rule for all professionals.
- **Impact**: More granular control. The UI requires selecting a professional when adding rules or blocked times.
