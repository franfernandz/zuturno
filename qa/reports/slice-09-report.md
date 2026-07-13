# Slice QA Report

Slice:
09 — Calendar Engine

Status:
PASS

---

## Functional QA

PASS:
- **Calendar visualization**: Week view (Mon–Sun) with time grid 08:00–20:00 in 30-min slots, bookings as colored blocks positioned by time
- **Day/week navigation**: Prev/Next week buttons, "Today" button, server action fetches bookings for any date range
- **Booking rendering**: Each booking shows service name, customer name, time. Blocks span their duration using absolute positioning
- **Status rendering**: Color-coded blocks — yellow (pending), blue (confirmed), green (in_progress), gray (completed), red (cancelled)
- **Manual booking**: Inline form with service/professional dropdowns, datetime picker, customer fields; reuses `createBooking` action with full validation
- **Complete/cancel booking**: Detail panel shows on booking click with Confirm/Start/Complete/Cancel buttons; uses same actions as slice 08
- **Revalidation**: All three booking actions (`create`, `update-status`, `cancel`) now revalidate both `/bookings` and `/calendar` paths

---

## Architecture QA

PASS:
- Calendar code lives in `src/domains/booking/components/` and `src/domains/booking/actions/` — no new domain
- All DB access stays in lib files, components delegate to server actions
- Page uses `requireCommerceAccess` for ownership verification
- Reuses existing boundaries: `getCommerceBySlug`, `getServicesByCommerce`, `getProfessionalsByCommerce`, `getBookingsByDateRange`
- No query logic in components

---

## Business Rules QA

PASS:
- Manual booking uses `createBooking` which validates: active service/professional, future dates, double-booking, customer dedup
- Status transitions match slice 08 state machine (pending→confirmed→in_progress→completed, any→cancelled)
- Ownership verification in `getCalendarBookings` server action (checks `owner_id`)

---

## Edge Cases QA

PASS:
- **Week calculation**: `getWeekStart` correctly handles Sunday (day=0) using special case `-6` offset
- **Cross-month/year**: Week label uses `toLocaleDateString("en", ...)` with month/day/year
- **Empty services/professionals**: Calendar renders gracefully with empty selects in manual form
- **No bookings in week**: Grid renders empty columns, no errors
- **Stale createState.bookingId**: `useEffect` only fires on changes; after failed creation `bookingId` stays undefined, no refresh
- **Booking outside 08:00–20:00**: `slotIndex` may return negative or >24 values; `pixelTop` would produce negative values. Booking block would render off-screen or with negative top (clipped by overflow hidden). Acceptable limitation for MVP — bookings outside operating hours shouldn't be created
- **Booking on non-start day in multi-day span**: `dayBookings` groups by `start_datetime` date; booking only appears on its start day column. Acceptable for MVP (most services < 2hr)

WARN:
- **No visual selection highlight**: Selected booking gets higher `zIndex` but no visible border/glow — hard to tell which booking is selected
- **No success feedback**: Manual booking form closes on success but no toast/confirmation message

---

## Required Fixes (Applied)

1. **HIGH** — Calendar revalidation missing from booking actions: `create-booking.ts`, `update-booking-status.ts`, `cancel-booking.ts` now all call `revalidatePath('/dashboard/commerce/[slug]/calendar')`

### Open (WONTFIX for MVP)

- Visual selection indicator for selected booking block
- Success toast on manual booking creation
- Multi-day booking rendering (e.g., spanning midnight)

---

## Approval

APPROVED
