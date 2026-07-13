# Database Schema Audit

> Protocolo de auditoría de schema (TR-002 — Database Governance).
> 
> **Única fuente de verdad**: `supabase/migrations/`

---

## Protocolo de auditoría

### Periodicidad

Ejecutar antes de cada release y ante cualquier cambio estructural en la base de datos.

### Procedimiento

1. **Extraer schema live** de Supabase vía `supabase db query --linked "SELECT ..."`
2. **Comparar** contra las migraciones en `supabase/migrations/`
3. **Verificar** cada punto del checklist
4. **Generar reporte** de diferencias si las hay
5. Si hay divergencias: crear una migración corrective y re-auditar

---

## Database Contract Audit — Resultados

> Fecha: 2026-07-12
> Status: **PASS**

### 1. Existencia de tablas

| Tabla | Esperada | Real | Estado |
|-------|----------|------|--------|
| commerces | ✓ | ✓ | ✅ |
| services | ✓ | ✓ | ✅ |
| professionals | ✓ | ✓ | ✅ |
| professional_services | ✓ | ✓ | ✅ |
| availability_rules | ✓ | ✓ | ✅ |
| blocked_times | ✓ | ✓ | ✅ |
| customers | ✓ | ✓ | ✅ |
| bookings | ✓ | ✓ | ✅ |
| notification_log | ✓ | ✓ | ✅ |

**Legacy tables**: 0 detectadas. ✅

### 2. Existencia de columnas

| Tabla | Columnas esperadas | Columnas reales | Estado |
|-------|-------------------|-----------------|--------|
| commerces | 20 | 20 | ✅ |
| services | 11 | 11 | ✅ |
| professionals | 9 | 9 | ✅ |
| professional_services | 3 | 3 | ✅ |
| availability_rules | 7 | 7 | ✅ |
| blocked_times | 6 | 6 | ✅ |
| customers | 7 | 7 | ✅ |
| bookings | 10 | 10 | ✅ |
| notification_log | 8 | 8 | ✅ |

**Tipos de datos**: Todos coinciden. ✅
**Defaults**: Todos coinciden. ✅
**Nullability**: Todas coinciden. ✅

### 3. Foreign Keys

| FK | Desde | Hacia | Delete Rule | Estado |
|----|-------|-------|-------------|--------|
| commerce → auth.users | commerces.owner_user_id | auth.users.id | — | ✅ |
| services → commerces | services.commerce_id | commerces.id | CASCADE | ✅ |
| professionals → commerces | professionals.commerce_id | commerces.id | CASCADE | ✅ |
| prof_services → professionals | professional_services.professional_id | professionals.id | CASCADE | ✅ |
| prof_services → services | professional_services.service_id | services.id | CASCADE | ✅ |
| availability → professionals | availability_rules.professional_id | professionals.id | CASCADE | ✅ |
| blocked → professionals | blocked_times.professional_id | professionals.id | CASCADE | ✅ |
| customers → commerces | customers.commerce_id | commerces.id | CASCADE | ✅ |
| bookings → commerces | bookings.commerce_id | commerces.id | CASCADE | ✅ |
| bookings → customers | bookings.customer_id | customers.id | CASCADE | ✅ |
| bookings → professionals | bookings.professional_id | professionals.id | CASCADE | ✅ |
| bookings → services | bookings.service_id | services.id | CASCADE | ✅ |
| notification_log → bookings | notification_log.booking_id | bookings.id | CASCADE | ✅ |

**Total: 13 FKs** (12 entre tablas de negocio + 1 a auth.users). ✅

### 4. Índices

| Índice | Tabla | Tipo | Estado |
|--------|-------|------|--------|
| commerces_slug_key | commerces | UNIQUE | ✅ |
| customers_commerce_id_phone_key | customers | UNIQUE (compuesto) | ✅ |
| notification_log_booking_id_type_key | notification_log | UNIQUE (compuesto) | ✅ |
| professional_services_professional_id_service_id_key | professional_services | UNIQUE (compuesto) | ✅ |
| idx_customers_commerce_id | customers | BTREE | ✅ |
| idx_customers_phone | customers | BTREE | ✅ |
| idx_bookings_commerce_id | bookings | BTREE | ✅ |
| idx_bookings_professional_id | bookings | BTREE | ✅ |
| idx_bookings_customer_id | bookings | BTREE | ✅ |
| idx_bookings_start_datetime | bookings | BTREE | ✅ |
| idx_notification_log_booking_type | notification_log | BTREE (compuesto) | ✅ |

**Total: 11 índices** (4 UNIQUE + 7 BTREE). ✅

### 5. Constraints

| Tabla | Check Constraint | Estado |
|-------|-----------------|--------|
| availability_rules | day_of_week BETWEEN 0 AND 6 | ✅ |
| bookings | status IN (pending, confirmed, in_progress, completed, cancelled) | ✅ |
| notification_log | type IN (confirmation, reminder, cancellation) | ✅ |
| notification_log | status IN (sent, failed) | ✅ |

**NOT NULL constraints**: 45 verificadas. ✅

**Trigger constraints (FK CASCADE)**: 12 verificadas. ✅

### 6. Triggers

| Trigger | Tabla | Evento | Timing | Estado |
|---------|-------|--------|--------|--------|
| trg_commerces_updated_at | commerces | UPDATE | BEFORE | ✅ |
| trg_services_updated_at | services | UPDATE | BEFORE | ✅ |
| trg_professionals_updated_at | professionals | UPDATE | BEFORE | ✅ |
| trg_availability_rules_updated_at | availability_rules | UPDATE | BEFORE | ✅ |
| trg_customers_updated_at | customers | UPDATE | BEFORE | ✅ |
| trg_bookings_updated_at | bookings | UPDATE | BEFORE | ✅ |

**Total: 6 triggers**. ✅

*Nota: `blocked_times` y `notification_log` no tienen `updated_at` por diseño.*

### 7. Funciones

| Función | Lenguaje | Estado |
|---------|----------|--------|
| update_updated_at() | plpgsql | ✅ |
| is_commerce_owner(uuid) | plpgsql security definer | ✅ |

### 8. RLS Policies

| Tabla | Políticas | Estado |
|-------|-----------|--------|
| commerces | 4 (Public select, Owner insert/update/delete) | ✅ |
| services | 5 (Public select active, Owner CRUD) | ✅ |
| professionals | 5 (Public select active, Owner CRUD) | ✅ |
| professional_services | 3 (Public select, Owner insert/delete) | ✅ |
| availability_rules | 4 (Public select, Owner insert/update/delete) | ✅ |
| blocked_times | 4 (Public select, Owner insert/update/delete) | ✅ |
| customers | 4 (Public select, Anonymous insert, Owner insert/update) | ✅ |
| bookings | 4 (Public select, Anonymous insert, Owner update/delete) | ✅ |
| notification_log | 3 (Owner select, Service role insert/update) | ✅ |

**Total: 36 políticas**. ✅

### 9. Compatibilidad con frontend

| Verificación | Resultado |
|-------------|-----------|
| Build sin errores | ✅ (19 rutas, 0 schema errors) |
| Lint | ⚠️ 4 errores pre-existentes (type style, no schema) |
| Rutas del dashboard (require auth) | ✅ |
| Rutas públicas (sin auth) | ✅ |

---

## Checklist de migraciones

Cada archivo en `supabase/migrations/` debe cumplir:

- [x] **Nomenclatura**: `NNN_description.sql` donde NNN es secuencial (001, 002...)
- [x] **Idempotencia**: usar `create table if not exists` o similar cuando sea posible
- [x] **Transaccional**: cada migración envuelta en transacción implícita
- [x] **Irreversible hacia atrás**: no alterar migraciones históricas
- [x] **Ejecutable**: debe pasar por `supabase db push --linked`
- [x] **Documentado**: header con descripción del cambio
- [x] **RLS incluido**: si crea tablas, debe incluir `enable row level security` y políticas
- [x] **Permisos incluidos**: grants a roles anon/authenticated/service_role

### Migraciones actuales

| # | Archivo | Descripción | Aplicada |
|---|---------|-------------|----------|
| 001 | `001_bootstrap.sql` | Schema inicial (tablas, FKs, índices, triggers) | ✅ |
| 002 | `002_rls_bootstrap.sql` | RLS policies + permisos de roles | ✅ |

---

## Checklist de deploy

Antes de aprobar un release a producción:

- [ ] Ejecutar Database Contract Audit completo (este documento)
- [ ] Verificar que `supabase/migrations/` y DB remota coinciden
- [ ] Verificar que `docs/database/DB_SCHEMA.md` está actualizado
- [ ] Verificar que `CHANGELOG.md` refleja los cambios
- [ ] Verificar que el frontend compila (`npm run build`)
- [ ] Verificar que no hay errores de schema en tiempo de ejecución
- [ ] Verificar backups de BD (si aplica)
- [ ] Verificar que no hay tablas/columnas legacy
- [ ] Verificar que RLS está habilitado en todas las tablas
- [ ] Aprobar release o bloquear según resultados

---

## Historial de auditorías

| Fecha | Versión | Resultado | Auditor |
|-------|---------|-----------|---------|
| 2026-07-12 | v1.1.0 | PASS | TR-002 |
