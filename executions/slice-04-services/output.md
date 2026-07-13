# Slice 04 — Services Engine · Output

> Completed: 2026-07-02
> Status: ✅ Ready for QA

---

## Deliverables

### 1. Service Types (`src/domains/services/types.ts`)

| Type | Fields |
|---|---|
| `Service` | id, commerce_id, name, description, duration_minutes, buffer_before_minutes, buffer_after_minutes, price, active, created_at, updated_at |
| `ServiceInput` | name, description, duration_minutes, buffer_before_minutes, buffer_after_minutes, price |

### 2. Services Domain — Library

| File | Function | Description |
|---|---|---|
| `lib/get-services.ts` | `getServicesByCommerce(commerceId)` | Fetches all services for a commerce, ordered by created_at |
| `lib/get-services.ts` | `getServiceById(serviceId)` | Fetches a single service by ID |

### 3. Services Domain — Server Actions

| Action | Supabase Operation | Description |
|---|---|---|
| `save-service.ts` | `INSERT INTO services` or `UPDATE services` | Unified action for create/update, determined by presence of `service_id` |
| `create-service.ts` | `INSERT INTO services` | Standalone create (unused, kept for API completeness) |
| `update-service.ts` | `UPDATE services` | Standalone update (unused, kept for API completeness) |
| `toggle-service.ts` | `UPDATE services SET active` | Toggles service active/inactive status |
| `delete-service.ts` | `DELETE FROM services` | Removes a service |

### 4. Services Domain — Components

| Component | Description | Pattern |
|---|---|---|
| `ServiceForm` | Create/edit form with name, description, duration, price, buffer fields | `useActionState`, pre-filled for edit via optional `service` prop |
| `ServiceCard` | Service display card with name, duration, buffers, price, active badge, toggle button | Client component, uses `useActionState` for toggle |
| `ServiceList` | Server component that fetches and renders all services or empty state | Async server component |

### 5. Routes

| Route | Page | Access | Description |
|---|---|---|---|
| `/dashboard/commerce/[slug]/services` | `dashboard/commerce/[slug]/services/page.tsx` | Protected | Lists services and provides create form. Sections: service list + add service form |

### 6. Sidebar Integration

- Added **Services** link to the dashboard sidebar navigation (between Dashboard and Settings)

### 7. Expected DB Schema (`services` table)

```sql
create table services (
  id uuid primary key default gen_random_uuid(),
  commerce_id uuid not null references commerces(id) on delete cascade,
  name text not null,
  description text,
  duration_minutes integer not null,
  buffer_before_minutes integer default 0,
  buffer_after_minutes integer default 0,
  price numeric(10,2),
  active boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
```

---

## Verification

- `npm run build` — ✅ Compiles & typechecks
- Routes: `/dashboard/commerce/[slug]/services`
- 0 new dependencies
