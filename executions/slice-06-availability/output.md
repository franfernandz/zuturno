# Slice 06 — Availability Engine · Output

> Completed: 2026-07-02
> Status: ✅ Ready for QA

---

## Deliverables

### 1. Availability Types (`src/domains/availability/types.ts`)

| Type | Fields |
|---|---|
| `AvailabilityRule` | id, professional_id, day_of_week (0-6), start_time, end_time, created_at, updated_at |
| `BlockedTime` | id, professional_id, start_datetime, end_datetime, reason, created_at |
| `TimeSlot` | start (Date), end (Date) |
| `RuleInput` | professional_id, day_of_week, start_time, end_time |
| `BlockedTimeInput` | professional_id, start_datetime, end_datetime, reason |
| Constants | `DAY_NAMES`, `DAY_FULL_NAMES` (day-of-week lookup tables) |

### 2. Availability Domain — Library

| File | Function | Description |
|---|---|---|
| `lib/get-rules.ts` | `getRulesByProfessional(professionalId)` | Fetches all rules for a professional |
| `lib/get-rules.ts` | `getRulesByCommerce(commerceId)` | Fetches all rules across all professionals in a commerce (joins through `professionals`) |
| `lib/get-blocked-times.ts` | `getBlockedTimesByProfessional(professionalId)` | Fetches all blocked times for a professional |
| `lib/get-blocked-times.ts` | `getBlockedTimesByCommerce(commerceId)` | Fetches all blocked times across all professionals in a commerce |
| `lib/get-blocked-times.ts` | `getBlockedTimesByDateRange(professionalId, startDate, endDate)` | Fetches blocked times within a date range |
| `lib/compute-slots.ts` | `computeAvailableWindows(rules, blockedTimes, date)` | **Pure function** — filters rules by day of week, creates time windows, subtracts blocked times |
| `lib/compute-slots.ts` | `sliceIntoSlots(windows, durationMinutes)` | **Pure function** — slices available windows into discrete slots of given duration |
| `lib/compute-slots.ts` | `getAvailableSlots(professionalId, date, durationMinutes)` | Orchestration — fetches rules + blocked times, computes windows, slices into slots |

### 3. Availability Domain — Server Actions

| Action | Supabase Operation | Description |
|---|---|---|
| `save-rule.ts` | INSERT INTO availability_rules | Creates a weekly rule with professional/day/time validation + ownership check |
| `delete-rule.ts` | DELETE FROM availability_rules | Removes a rule with ownership verification chain (rule → professional → commerce → owner) |
| `save-blocked-time.ts` | INSERT INTO blocked_times | Creates a blocked time with datetime validation + ownership check |
| `delete-blocked-time.ts` | DELETE FROM blocked_times | Removes a blocked time with ownership verification chain |
| Wrappers: `deleteRuleForm`, `deleteBlockedTimeForm` | Same | Void-returning wrappers for direct `<form action={...}>` usage in server components |

### 4. Availability Domain — Components

| Component | Description | Pattern |
|---|---|---|
| `WeeklyRulesForm` | Add rule form: professional selector, day-of-week selector, start/end time inputs | Client component, `useActionState` |
| `WeeklyRulesList` | Server component: renders all rules with professional name, day badge, time range, delete button | Async server component |
| `BlockedTimeForm` | Add blocked time form: professional selector, start/end datetime-local, reason input | Client component, `useActionState` |
| `BlockedTimeList` | Server component: renders all blocked times with professional name, formatted datetime range, reason, delete button | Async server component |

### 5. Slot Computation Engine (`lib/compute-slots.ts`)

```
Rules (weekly)
    │
    ▼
 filter by date.getDay()
    │
    ▼
 day-specific rules
    │
    ▼
 combineDateAndTime() ──► available windows
    │
    ▼
 subtractBlockedFromWindows()  ◄── Blocked times
    │
    ▼
 clean windows
    │
    ▼
 sliceIntoSlots(durationMinutes)
    │
    ▼
 discrete TimeSlot[]
```

### 6. Routes

| Route | Page | Access | Description |
|---|---|---|---|
| `/dashboard/commerce/[slug]/availability` | `dashboard/commerce/[slug]/availability/page.tsx` | Protected | Four sections: weekly rules list, add rule form, blocked times list, add blocked time form |

### 7. Sidebar Integration

- Added **Availability** link to the dashboard sidebar navigation (between Professionals and Settings)

### 8. Expected DB Schema

```sql
create table availability_rules (
  id uuid primary key default gen_random_uuid(),
  professional_id uuid not null references professionals(id) on delete cascade,
  day_of_week smallint not null check (day_of_week between 0 and 6),
  start_time time not null,
  end_time time not null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table blocked_times (
  id uuid primary key default gen_random_uuid(),
  professional_id uuid not null references professionals(id) on delete cascade,
  start_datetime timestamptz not null,
  end_datetime timestamptz not null,
  reason text,
  created_at timestamptz default now()
);
```

---

## Verification

- `npm run build` — ✅ Compiles & typechecks
- Routes: `/dashboard/commerce/[slug]/availability`
- 0 new dependencies
