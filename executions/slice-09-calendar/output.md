# Slice 09 — Calendar Engine

## Output

### No DDL needed
Reuses existing `bookings` table from slice 08. No new tables or columns.

### New Files Created

```
src/domains/booking/
├── actions/
│   └── get-calendar-bookings.ts       — server action: fetch bookings for date range with ownership check
└── components/
    └── CalendarView.tsx               — client component: week view grid with navigation + booking actions + manual booking form

src/app/dashboard/commerce/[slug]/calendar/
└── page.tsx                           — server component: fetches commerce/services/professionals/week-booking data
```

### Modified Files

- `src/app/dashboard/layout.tsx` — added "Calendar" link between "Availability" and "Bookings" in sidebar

### Architecture

**Page flow:**
1. Server component loads commerce + active services + active professionals + initial week bookings
2. Passes all data to `CalendarView` client component
3. Client handles navigation (prev/next week, today) by calling `getCalendarBookings` server action

**CalendarView features:**
- **Week view**: Mon–Sun columns, time slots 08:00–20:00 in 30-min increments (44px per slot)
- **Bookings**: rendered as absolutely positioned blocks within each day column, spanning their time range
- **Status colors**: yellow (pending), blue (confirmed), green (in_progress), gray (completed), red (cancelled)
- **Click on booking**: shows detail panel below calendar with status-transition buttons (Confirm/Start/Complete) + Cancel
- **Click on empty slot**: opens manual booking form with pre-filled datetime
- **New Booking button**: toggles inline form for manual phone/walk-in bookings

**Reused from previous slices:**
- `createBooking`, `updateBookingStatus`, `cancelBooking` actions
- `getBookingsByDateRange` lib function
- `getCommerceBySlug`, `getServicesByCommerce`, `getProfessionalsByCommerce` lib functions

### Verification

```bash
npm run build  # PASS — 17 routes total
```

### Routes

| Route | Type | Description |
|---|---|---|
| `/dashboard/commerce/[slug]/calendar` | Dynamic | Weekly calendar view with booking management |

### Sidebar

New link between "Availability" and "Bookings":
- Dashboard > Services > Professionals > Availability > **Calendar** > Bookings > Settings
