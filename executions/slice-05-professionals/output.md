# Slice 05 — Professionals Engine · Output

> Completed: 2026-07-02
> Status: ✅ Ready for QA

---

## Deliverables

### 1. Professional Types (`src/domains/professionals/types.ts`)

| Type | Fields |
|---|---|
| `Professional` | id, commerce_id, name, email, phone, category, active, created_at, updated_at |
| `ProfessionalWithServiceIds` | Professional + service_ids: string[] |
| `ProfessionalInput` | name, email, phone, category, service_ids |

### 2. Professionals Domain — Library

| File | Function | Description |
|---|---|---|
| `lib/get-professionals.ts` | `getProfessionalsByCommerce(commerceId)` | Fetches all professionals for a commerce with their assigned service_ids, ordered by created_at |
| `lib/get-professionals.ts` | `getProfessionalById(professionalId)` | Fetches a single professional by ID |

### 3. Professionals Domain — Server Actions

| Action | Supabase Operation | Description |
|---|---|---|
| `save-professional.ts` | INSERT / UPDATE professionals + sync professional_services | Unified create/update; deletes + re-inserts service assignments on update |
| `toggle-professional.ts` | UPDATE professionals SET active | Toggles professional active/inactive status with ownership verification |
| `delete-professional.ts` | DELETE FROM professionals (cascades to professional_services) | Removes professional with ownership verification |

### 4. Professionals Domain — Components

| Component | Description | Pattern |
|---|---|---|
| `ProfessionalForm` | Create/edit form with name, email, phone, category, and service assignment checkboxes | `useActionState`, pre-filled for edit via optional `professional` prop; receives `services` list for checkboxes |
| `ProfessionalCard` | Display card with name, contact info, category, assigned service tags, active badge, toggle/edit/delete actions | Client component, uses `useActionState` for toggle and delete; inline edit mode via `useState` |
| `ProfessionalList` | Server component that fetches both professionals and services, builds servicesMap, and renders all cards or empty state | Async server component |

### 5. Routes

| Route | Page | Access | Description |
|---|---|---|---|
| `/dashboard/commerce/[slug]/professionals` | `dashboard/commerce/[slug]/professionals/page.tsx` | Protected | Lists professionals and provides create form. Sections: professional list + add professional form |

### 6. Sidebar Integration

- Added **Professionals** link to the dashboard sidebar navigation (between Services and Settings)

### 7. Expected DB Schema

```sql
create table professionals (
  id uuid primary key default gen_random_uuid(),
  commerce_id uuid not null references commerces(id) on delete cascade,
  name text not null,
  email text,
  phone text,
  category text,
  active boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table professional_services (
  id uuid primary key default gen_random_uuid(),
  professional_id uuid not null references professionals(id) on delete cascade,
  service_id uuid not null references services(id) on delete cascade,
  unique(professional_id, service_id)
);
```

---

## Verification

- `npm run build` — ✅ Compiles & typechecks
- Routes: `/dashboard/commerce/[slug]/professionals`
- 0 new dependencies
