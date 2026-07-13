# TR-001 — Database Audit Report

## Status: PASS

---

## Resumen

Reset y bootstrap de la base de datos completados. Schema canónico aplicado vía migración `001_bootstrap.sql`.

---

## Fase 1 — Auditoría inicial

### Schema heredado detectado

Antes del reset, la base de datos conservaba tablas del proyecto legacy. Se detectaron errores previos:
- `Could not find the 'description' column of 'services' in the schema cache`
- `Could not find the 'buffer_after_minutes' column of 'services' in the schema cache`

### Acciones tomadas
- `drop schema public cascade` ejecutado
- `create schema public` reconstruido
- Permisos de schema restaurados

---

## Fase 2 — Bootstrap verify

### Tablas creadas (9/9)

| Tabla | Estado |
|-------|--------|
| commerces | ✓ |
| services | ✓ |
| professionals | ✓ |
| professional_services | ✓ |
| availability_rules | ✓ |
| blocked_times | ✓ |
| customers | ✓ |
| bookings | ✓ |
| notification_log | ✓ |

### Columnas verificadas por tabla

**commerces** (20 columnas): id, owner_user_id, name, slug, contact_email, contact_phone, website, address, city, state, postal_code, country, latitude, longitude, logo_url, brand_color, notify_email, notify_sms, created_at, updated_at ✓

**services** (11 columnas): id, commerce_id, name, description, duration_minutes, buffer_before_minutes, buffer_after_minutes, price, active, created_at, updated_at ✓

**professionals** (9 columnas): id, commerce_id, name, email, phone, category, active, created_at, updated_at ✓

**professional_services** (3 columnas): id, professional_id, service_id ✓

**availability_rules** (7 columnas): id, professional_id, day_of_week, start_time, end_time, created_at, updated_at ✓

**blocked_times** (5 columnas): id, professional_id, start_datetime, end_datetime, reason, created_at ✓

**customers** (7 columnas): id, commerce_id, name, email, phone, created_at, updated_at ✓

**bookings** (10 columnas): id, commerce_id, customer_id, professional_id, service_id, start_datetime, end_datetime, status, notes, created_at, updated_at ✓

**notification_log** (8 columnas): id, booking_id, type, recipient_email, recipient_name, status, error_message, sent_at ✓

### Foreign Keys (12/12)

| FK | Origen | Destino | Estado |
|----|--------|---------|--------|
| services.commerce_id → commerces.id | services | commerces | ✓ |
| professionals.commerce_id → commerces.id | professionals | commerces | ✓ |
| professional_services.professional_id → professionals.id | professional_services | professionals | ✓ |
| professional_services.service_id → services.id | professional_services | services | ✓ |
| availability_rules.professional_id → professionals.id | availability_rules | professionals | ✓ |
| blocked_times.professional_id → professionals.id | blocked_times | professionals | ✓ |
| customers.commerce_id → commerces.id | customers | commerces | ✓ |
| bookings.commerce_id → commerces.id | bookings | commerces | ✓ |
| bookings.customer_id → customers.id | bookings | customers | ✓ |
| bookings.professional_id → professionals.id | bookings | professionals | ✓ |
| bookings.service_id → services.id | bookings | services | ✓ |
| notification_log.booking_id → bookings.id | notification_log | bookings | ✓ |

### Índices (7/7)

| Índice | Tabla | Estado |
|--------|-------|--------|
| idx_customers_commerce_id | customers | ✓ |
| idx_customers_phone | customers | ✓ |
| idx_bookings_commerce_id | bookings | ✓ |
| idx_bookings_professional_id | bookings | ✓ |
| idx_bookings_customer_id | bookings | ✓ |
| idx_bookings_start_datetime | bookings | ✓ |
| idx_notification_log_booking_type | notification_log | ✓ |

### Constraints adicionales

- **Unique**: commerces(slug), customers(commerce_id, phone), notification_log(booking_id, type), professional_services(professional_id, service_id) ✓
- **Check**: availability_rules(day_of_week 0-6), bookings(status in pending/confirmed/in_progress/completed/cancelled), notification_log(type in confirmation/reminder/cancellation, status in sent/failed) ✓

### Triggers (6/6)

| Trigger | Tabla | Estado |
|---------|-------|--------|
| trg_commerces_updated_at | commerces | ✓ |
| trg_services_updated_at | services | ✓ |
| trg_professionals_updated_at | professionals | ✓ |
| trg_availability_rules_updated_at | availability_rules | ✓ |
| trg_customers_updated_at | customers | ✓ |
| trg_bookings_updated_at | bookings | ✓ |

### Función helper
- `update_updated_at()` — creada ✓

---

## Resultado: PASS

El schema coincide exactamente con `docs/database/DB_SCHEMA.md` y `supabase/migrations/001_bootstrap.sql`.

No se detectaron inconsistencias.
