-- Zuturno — RLS & Security Bootstrap
-- Migration 002
-- Enables Row Level Security on all tables and creates policies
-- based on the business model:
--   - Public/anonymous: read-only access to resources needed for booking
--   - Commerce owner: full CRUD on own commerce data
--   - Anonymous: insert on customers and bookings (public booking flow)

-- ============================================================
-- Enable RLS on all tables
-- ============================================================
alter table commerces enable row level security;
alter table services enable row level security;
alter table professionals enable row level security;
alter table professional_services enable row level security;
alter table availability_rules enable row level security;
alter table blocked_times enable row level security;
alter table customers enable row level security;
alter table bookings enable row level security;
alter table notification_log enable row level security;

-- ============================================================
-- Helper: check if the current user owns a commerce
-- ============================================================
create or replace function is_commerce_owner(commerce_id uuid)
returns boolean as $$
begin
  return exists (
    select 1 from commerces
    where id = commerce_id
      and owner_user_id = auth.uid()
  );
end;
$$ language plpgsql security definer;

-- ============================================================
-- Policies: commerces
-- ============================================================
-- Public: anyone can read commerces (needed for public pages and booking)
create policy "Public can read commerces"
  on commerces for select
  using (true);

-- Owner: can insert own commerce
create policy "Owner can insert commerce"
  on commerces for insert
  with check (owner_user_id = auth.uid());

-- Owner: can update own commerce
create policy "Owner can update commerce"
  on commerces for update
  using (owner_user_id = auth.uid())
  with check (owner_user_id = auth.uid());

-- Owner: can delete own commerce
create policy "Owner can delete commerce"
  on commerces for delete
  using (owner_user_id = auth.uid());

-- ============================================================
-- Policies: services
-- ============================================================
-- Public: anyone can read active services (needed for public booking)
create policy "Public can read active services"
  on services for select
  using (active = true);

-- Owner: can read all own services (including inactive)
create policy "Owner can read all own services"
  on services for select
  using (is_commerce_owner(commerce_id));

-- Owner: can insert own services
create policy "Owner can insert services"
  on services for insert
  with check (is_commerce_owner(commerce_id));

-- Owner: can update own services
create policy "Owner can update services"
  on services for update
  using (is_commerce_owner(commerce_id))
  with check (is_commerce_owner(commerce_id));

-- Owner: can delete own services
create policy "Owner can delete services"
  on services for delete
  using (is_commerce_owner(commerce_id));

-- ============================================================
-- Policies: professionals
-- ============================================================
-- Public: anyone can read active professionals
create policy "Public can read active professionals"
  on professionals for select
  using (active = true);

-- Owner: can read all own professionals
create policy "Owner can read all own professionals"
  on professionals for select
  using (is_commerce_owner(commerce_id));

-- Owner: can insert own professionals
create policy "Owner can insert professionals"
  on professionals for insert
  with check (is_commerce_owner(commerce_id));

-- Owner: can update own professionals
create policy "Owner can update professionals"
  on professionals for update
  using (is_commerce_owner(commerce_id))
  with check (is_commerce_owner(commerce_id));

-- Owner: can delete own professionals
create policy "Owner can delete professionals"
  on professionals for delete
  using (is_commerce_owner(commerce_id));

-- ============================================================
-- Policies: professional_services
-- ============================================================
-- Public: anyone can read professional_services
create policy "Public can read professional_services"
  on professional_services for select
  using (true);

-- Owner: can manage own professional_services
create policy "Owner can insert professional_services"
  on professional_services for insert
  with check (
    exists (
      select 1 from professionals p
      where p.id = professional_id
        and is_commerce_owner(p.commerce_id)
    )
  );

create policy "Owner can delete professional_services"
  on professional_services for delete
  using (
    exists (
      select 1 from professionals p
      where p.id = professional_id
        and is_commerce_owner(p.commerce_id)
    )
  );

-- ============================================================
-- Policies: availability_rules
-- ============================================================
-- Public: anyone can read availability_rules (needed for slot computation)
create policy "Public can read availability_rules"
  on availability_rules for select
  using (true);

-- Owner: can manage availability_rules for own professionals
create policy "Owner can insert availability_rules"
  on availability_rules for insert
  with check (
    exists (
      select 1 from professionals p
      where p.id = professional_id
        and is_commerce_owner(p.commerce_id)
    )
  );

create policy "Owner can update availability_rules"
  on availability_rules for update
  using (
    exists (
      select 1 from professionals p
      where p.id = professional_id
        and is_commerce_owner(p.commerce_id)
    )
  );

create policy "Owner can delete availability_rules"
  on availability_rules for delete
  using (
    exists (
      select 1 from professionals p
      where p.id = professional_id
        and is_commerce_owner(p.commerce_id)
    )
  );

-- ============================================================
-- Policies: blocked_times
-- ============================================================
-- Public: anyone can read blocked_times (needed for slot computation)
create policy "Public can read blocked_times"
  on blocked_times for select
  using (true);

-- Owner: can manage blocked_times for own professionals
create policy "Owner can insert blocked_times"
  on blocked_times for insert
  with check (
    exists (
      select 1 from professionals p
      where p.id = professional_id
        and is_commerce_owner(p.commerce_id)
    )
  );

create policy "Owner can update blocked_times"
  on blocked_times for update
  using (
    exists (
      select 1 from professionals p
      where p.id = professional_id
        and is_commerce_owner(p.commerce_id)
    )
  );

create policy "Owner can delete blocked_times"
  on blocked_times for delete
  using (
    exists (
      select 1 from professionals p
      where p.id = professional_id
        and is_commerce_owner(p.commerce_id)
    )
  );

-- ============================================================
-- Policies: customers
-- ============================================================
-- Public: anyone can read customers (needed for public booking confirmation)
create policy "Public can read customers"
  on customers for select
  using (true);

-- Anonymous: can insert customers (public booking flow)
create policy "Anonymous can insert customers"
  on customers for insert
  with check (
    exists (
      select 1 from commerces c
      where c.id = commerce_id
    )
  );

-- Owner: can manage own customers
create policy "Owner can insert customers"
  on customers for insert
  with check (is_commerce_owner(commerce_id));

create policy "Owner can update customers"
  on customers for update
  using (is_commerce_owner(commerce_id))
  with check (is_commerce_owner(commerce_id));

-- ============================================================
-- Policies: bookings
-- ============================================================
-- Public: anyone can read bookings (needed for public booking confirmation)
create policy "Public can read bookings"
  on bookings for select
  using (true);

-- Anonymous: can create bookings (public booking flow)
create policy "Anonymous can create bookings"
  on bookings for insert
  with check (
    exists (
      select 1 from commerces c
      where c.id = commerce_id
    )
  );

-- Owner: can update own bookings
create policy "Owner can update bookings"
  on bookings for update
  using (is_commerce_owner(commerce_id))
  with check (is_commerce_owner(commerce_id));

-- Owner: can delete own bookings
create policy "Owner can delete bookings"
  on bookings for delete
  using (is_commerce_owner(commerce_id));

-- ============================================================
-- Policies: notification_log
-- ============================================================
-- Owner: can read own notification_log
create policy "Owner can read notification_log"
  on notification_log for select
  using (
    exists (
      select 1 from bookings b
      where b.id = booking_id
        and is_commerce_owner(b.commerce_id)
    )
  );

-- service_role: can insert notification_log (backend/dispatch)
create policy "Service role can insert notification_log"
  on notification_log for insert
  with check (auth.role() = 'service_role');

-- service_role: can update notification_log
create policy "Service role can update notification_log"
  on notification_log for update
  using (auth.role() = 'service_role');

-- ============================================================
-- Table-level privileges
-- ============================================================
-- After `drop schema public cascade`, table privileges are lost.
-- These grants restore the minimum required privileges.

-- anon: read access for public pages and booking flow
grant select on commerces to anon;
grant select on services to anon;
grant select on professionals to anon;
grant select on professional_services to anon;
grant select on availability_rules to anon;
grant select on blocked_times to anon;
grant select on customers to anon;
grant select on bookings to anon;

-- anon: insert access for public booking flow
grant insert on customers to anon;
grant insert on bookings to anon;

-- authenticated: full CRUD for commerce owners
grant select, insert, update, delete on commerces to authenticated;
grant select, insert, update, delete on services to authenticated;
grant select, insert, update, delete on professionals to authenticated;
grant select, insert, update, delete on professional_services to authenticated;
grant select, insert, update, delete on availability_rules to authenticated;
grant select, insert, update, delete on blocked_times to authenticated;
grant select, insert, update, delete on customers to authenticated;
grant select, insert, update, delete on bookings to authenticated;
grant select, insert, update on notification_log to authenticated;

-- service_role: manage notifications
grant select, insert, update on notification_log to service_role;
