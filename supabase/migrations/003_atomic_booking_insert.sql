-- Zuturno — Atomic Booking Insert & Unique Constraint
-- Migration 003
-- Adds a unique constraint to prevent double-booking at the database level,
-- and a helper RPC for atomic check-and-insert.

-- ============================================================
-- 1. Unique constraint: prevent overlapping bookings for the
--    same professional at the same start time.
--    This is the database-level guarantee against TOCTOU races.
--    We exclude cancelled bookings from the constraint so they
--    can be re-booked.
-- ============================================================
-- We need a partial unique index because we want to allow
-- re-booking cancelled slots, but prevent duplicates for
-- non-cancelled bookings.
-- Note: PostgreSQL partial unique indexes enforce uniqueness
-- only on rows where the predicate matches.
-- We create a unique index on (professional_id, start_datetime)
-- for all non-cancelled bookings.
create unique index idx_bookings_unique_active_slot
  on bookings (professional_id, start_datetime)
  where status <> 'cancelled';

-- ============================================================
-- 2. RPC: insert_booking
--    Atomically checks slot availability and inserts a booking.
--    Uses the partial unique index as the concurrency guarantee.
--    If a conflicting non-cancelled booking exists, the insert
--    will raise a unique violation, which we catch and return
--    as a clean "slot not available" error.
-- ============================================================
create or replace function insert_booking(
  p_commerce_id uuid,
  p_customer_id uuid,
  p_professional_id uuid,
  p_service_id uuid,
  p_start_datetime timestamptz,
  p_end_datetime timestamptz,
  p_notes text default null
)
returns jsonb
language plpgsql
as $$
declare
  v_booking_id uuid;
begin
  insert into bookings (
    commerce_id, customer_id, professional_id, service_id,
    start_datetime, end_datetime, status, notes
  ) values (
    p_commerce_id, p_customer_id, p_professional_id, p_service_id,
    p_start_datetime, p_end_datetime, 'pending', p_notes
  )
  returning id into v_booking_id;

  return jsonb_build_object('ok', true, 'booking_id', v_booking_id);

exception
  when unique_violation then
    return jsonb_build_object('ok', false, 'error', 'Este horario ya no está disponible');
  when others then
    return jsonb_build_object('ok', false, 'error', SQLERRM);
end;
$$;
