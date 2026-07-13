# Slice 08 — Booking Engine

## Output

### DDL (run in Supabase SQL Editor)

```sql
-- Customers table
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

-- Bookings table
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

-- Indexes
create index if not exists idx_bookings_commerce_id on bookings(commerce_id);
create index if not exists idx_bookings_professional_id on bookings(professional_id);
create index if not exists idx_bookings_customer_id on bookings(customer_id);
create index if not exists idx_bookings_start_datetime on bookings(start_datetime);
create index if not exists idx_customers_commerce_id on customers(commerce_id);
create index if not exists idx_customers_phone on customers(phone);
```

### New Files Created

```
src/domains/booking/
├── types.ts                          — Customer, Booking, BookingWithRelations, BookingInput
├── index.ts                          — barrel export
├── lib/
│   ├── get-customers.ts              — findCustomerByPhone, findCustomerByEmail, upsertCustomer
│   ├── get-bookings.ts               — getBookingsByCommerce, getBookingById, getBookingsByDateRange
│   └── is-slot-available.ts          — double-booking prevention (overlap query, excludes cancelled)
├── actions/
│   ├── create-booking.ts             — customer dedup + availability check + booking creation
│   ├── cancel-booking.ts             — ownership verification + status → cancelled
│   └── update-booking-status.ts      — state machine (pending→confirmed→in_progress→completed, any→cancelled)
└── components/
    ├── BookingForm.tsx               — public client form (useActionState + router.push on success)
    ├── BookingCard.tsx               — card with status badge, customer info, cancel button
    └── BookingList.tsx               — list of BookingCard with empty state

src/app/(public)/[slug]/book/
├── page.tsx                          — public booking page (server component, fetches services/professionals)
└── [id]/
    └── page.tsx                      — booking confirmation page

src/app/dashboard/commerce/[slug]/bookings/
└── page.tsx                          — dashboard bookings management (tabs: pending/confirmed/...)

src/domains/auth/lib/get-user.ts      — added requireCommerceAccess(commerceId) helper
```

### Modified Files

- `src/app/dashboard/layout.tsx` — added "Bookings" link to sidebar
- `src/domains/auth/lib/get-user.ts` — added `requireCommerceAccess` helper

### Architecture Decisions

- **D1** Slot locking: `is-slot-available.ts` checks for overlapping non-cancelled bookings per professional. Uses `lt(start, end) AND gt(end, start)` for overlap detection.
- **D2** Customer dedup: `upsertCustomer` searches by phone first, then email. Updates name on match; creates new if neither matches.
- **D3** End time computed from service duration: no manual end time input, computed server-side from `start_datetime + duration_minutes`.
- **D4** State machine: `update-booking-status.ts` enforces valid transitions (pending→confirmed→in_progress→completed; any→cancelled).
- **D5** Void-returning wrapper: `cancelBookingForm` for direct `<form action={...}>` in server components.
- **D6** useActionState without redirect: BookingForm returns `bookingId` in state, client calls `router.push()` to confirmation page (avoids the React 19 redirect restriction).

### Verification

```bash
npm run build  # PASS — 16 routes total
```

### Routes

| Route | Type | Description |
|---|---|---|
| `/[slug]/book` | Dynamic | Public booking form |
| `/[slug]/book/[id]` | Dynamic | Booking confirmation |
| `/dashboard/commerce/[slug]/bookings` | Dynamic | Dashboard booking management |
