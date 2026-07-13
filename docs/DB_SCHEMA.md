# Database Schema — Zuturno

> Compiled from execution docs. Run each DDL block in Supabase SQL Editor in order.
> **Note**: No formal migrations exist — schema is applied manually.

---

## Table: `commerces`

> Source: `executions/slice-03-commerce/output.md`

```sql
create table commerces (
  id uuid primary key default gen_random_uuid(),
  owner_user_id uuid not null references auth.users(id),
  name text not null,
  slug text not null unique,
  contact_email text,
  contact_phone text,
  website text,
  address text,
  city text,
  state text,
  postal_code text,
  country text,
  latitude numeric,
  longitude numeric,
  logo_url text,
  brand_color text default '#18181b',
  notify_email boolean default true,
  notify_sms boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
```

---

## Table: `services`

> Source: `executions/slice-04-services/output.md`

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

## Table: `professionals`

> Source: `executions/slice-05-professionals/output.md`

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
```

## Table: `professional_services` (join)

```sql
create table professional_services (
  id uuid primary key default gen_random_uuid(),
  professional_id uuid not null references professionals(id) on delete cascade,
  service_id uuid not null references services(id) on delete cascade,
  unique(professional_id, service_id)
);
```

---

## Table: `availability_rules`

> Source: `executions/slice-06-availability/output.md`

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
```

## Table: `blocked_times`

```sql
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

## Table: `customers`

> Source: `executions/slice-08-booking/output.md`

```sql
create table if not exists customers (
  id uuid primary key default gen_random_uuid(),
  commerce_id uuid not null references commerces(id) on delete cascade,
  name text not null,
  email text,
  phone text,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique(commerce_id, phone)
);

create index if not exists idx_customers_commerce_id on customers(commerce_id);
create index if not exists idx_customers_phone on customers(phone);
```

## Table: `bookings`

```sql
create table if not exists bookings (
  id uuid primary key default gen_random_uuid(),
  commerce_id uuid not null references commerces(id) on delete cascade,
  customer_id uuid not null references customers(id) on delete cascade,
  professional_id uuid not null references professionals(id) on delete cascade,
  service_id uuid not null references services(id) on delete cascade,
  start_datetime timestamptz not null,
  end_datetime timestamptz not null,
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'in_progress', 'completed', 'cancelled')),
  notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists idx_bookings_commerce_id on bookings(commerce_id);
create index if not exists idx_bookings_professional_id on bookings(professional_id);
create index if not exists idx_bookings_customer_id on bookings(customer_id);
create index if not exists idx_bookings_start_datetime on bookings(start_datetime);
```

---

## Table: `notification_log`

> Source: `executions/slice-10-notifications/output.md`

```sql
create table if not exists notification_log (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references bookings(id) on delete cascade,
  type text not null check (type in ('confirmation', 'reminder', 'cancellation')),
  recipient_email text not null,
  recipient_name text not null,
  status text not null default 'sent' check (status in ('sent', 'failed')),
  error_message text,
  sent_at timestamptz default now(),
  unique(booking_id, type)
);

create index if not exists idx_notification_log_booking_type on notification_log(booking_id, type);
```

---

## DDL Rename: `commerces.owner_id` → `commerces.owner_user_id`

After running the original `commerces` DDL, apply this migration:

```sql
alter table commerces rename column owner_id to owner_user_id;
```

---

## Pending: `services` missing columns

If the `services` table was created before Slice 04 (services engine), it may be missing `buffer_before_minutes` and `buffer_after_minutes`:

```sql
alter table services
  add column if not exists buffer_before_minutes integer default 0,
  add column if not exists buffer_after_minutes integer default 0;
```

---

## Pending: `updated_at` Trigger

All tables with `updated_at` columns need an auto-update trigger. Not yet applied:

```sql
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plphtpl;

-- Apply to each table:
create trigger trg_commerces_updated_at before update on commerces for each row execute function update_updated_at();
create trigger trg_services_updated_at before update on services for each row execute function update_updated_at();
create trigger trg_professionals_updated_at before update on professionals for each row execute function update_updated_at();
create trigger trg_availability_rules_updated_at before update on availability_rules for each row execute function update_updated_at();
create trigger trg_customers_updated_at before update on customers for each row execute function update_updated_at();
create trigger trg_bookings_updated_at before update on bookings for each row execute function update_updated_at();
```

---

## Entity Relationship (text)

```
auth.users
    ↑ owner_user_id
commerces ──── services
    ↑              ↑
    │         professionals ──── professional_services
    │              ↑
    │         availability_rules
    │         blocked_times
    │         bookings ──── notification_log
    │              ↑
    └──────── customers
```
