# Slice QA Report

**Slice:** 10 — Notification Engine

**Status:** PASS

---

## Functional QA

**PASS:**
- **Idempotency**: `dispatchNotification` checks `notification_log` for existing `(booking_id, type)` before sending — skips if exists
- **Trigger on create**: `create-booking.ts` calls `dispatchNotification(id, "confirmation")` after successful booking creation
- **Trigger on cancel**: `cancel-booking.ts` calls `dispatchNotification(id, "cancellation")` after successful cancellation
- **HTML templates**: `renderConfirmationEmail`, `renderCancellationEmail`, `renderReminderEmail` produce valid HTML with booking details table and "Ver Reserva" link
- **XSS prevention**: All user-supplied values in emails are escaped via `h()` helper (`&`, `<`, `>`, `"`)
- **Spanish locale**: Dates and times use `toLocaleDateString("es", ...)` and `toLocaleTimeString("es", ...)`
- **Fire-and-forget**: Notifications dispatched via `.catch()` — never block the booking action response
- **No-email customers**: Customers without email are skipped with a warning log
- **Dev mode**: In development, `sendEmail` logs to console instead of sending
- **Failure logging**: If `sendEmail` throws, the failure is recorded in `notification_log` with `status = "failed"` and the error message
- **Booking not found**: If the booking disappears between trigger and dispatch, it logs a warning and returns gracefully

---

## Architecture QA

**PASS:**
- Notification domain fully encapsulated in `src/domains/notifications/` — types, lib
- No other domain imports from notifications (zero reverse coupling)
- Bookings domain imports `dispatchNotification` — correct cross-domain reference (bookings trigger notifications)
- Templates are pure functions — no side effects, easy to test
- `sendEmail` is a single-function transport — swap implementation without touching dispatch logic
- All DB access in `dispatch.ts` uses `infra/supabase/server.ts` — no direct client usage
- No new routes needed — notifications are triggered from existing booking actions

---

## Business Rules QA

**PASS:**
- Idempotency: `UNIQUE(booking_id, type)` constraint prevents double-sending
- Customer email required: dispatch skips if `customer.email` is null
- Only confirmation and cancellation triggered in MVP (reminder templates ready but no scheduler)
- Booking URL in email points to correct public page: `/{slug}/book/{booking_id}`
- Email transport is pluggable: swap `sendEmail` body for Resend/SendGrid without signature change

---

## Edge Cases QA

**PASS:**
- **Booking deleted before dispatch**: `booking` query returns null → warning logged, no crash
- **Customer without email**: dispatch returns early with warning
- **Email send failure**: caught in try/catch, logged as `failed` in `notification_log`
- **Double trigger**: second call finds existing log entry → skips (idempotency)
- **Notification log insert failure**: logged as error but doesn't crash the action
- **HTML injection**: All fields escaped via `h()` — `customer_name`, `commerce_name`, `service_name`, `professional_name`
- **Very long customer names**: No truncation — acceptable for MVP
- **Unicode characters**: JSX/HTML handles UTF-8 natively

---

## Required Fixes

None.

---

## Approval

**APPROVED**
