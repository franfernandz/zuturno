# TR-001 — Database Reset & Bootstrap

## Tipo

Technical Request

---

## Objetivo

Eliminar completamente el schema heredado de Zuturno Legacy y reconstruir la base de datos desde cero utilizando exclusivamente el schema canónico definido en `docs/database/DB_SCHEMA.md`.

Este request existe para garantizar que el frontend, la documentación y la base de datos compartan una única fuente de verdad.

---

## Contexto

Durante el desarrollo de la nueva versión de Zuturno se detectaron inconsistencias entre la estructura real de Supabase y el schema definido para el proyecto.

Errores observados:

* `Could not find the 'description' column of 'services' in the schema cache`
* `Could not find the 'buffer_after_minutes' column of 'services' in the schema cache`

La causa identificada es que la base actual conserva tablas y columnas del proyecto legacy.

---

## Restricciones

* No preservar compatibilidad con Zuturno Legacy.
* No migrar datos existentes.
* No modificar el frontend.
* No alterar slices previos.
* No crear nuevas entidades fuera del schema oficial.
* No introducir dependencias nuevas.

---

## Responsabilidades del agente

### Fase 1 — Auditoría

* Analizar el schema actual de Supabase.
* Compararlo con `docs/database/DB_SCHEMA.md`.
* Generar un informe de diferencias.

### Fase 2 — Reset

Ejecutar:

```sql
drop schema public cascade;
create schema public;
grant usage on schema public to postgres, anon, authenticated, service_role;
grant all on schema public to postgres, service_role;
```

---

### Fase 3 — Bootstrap

Reconstruir completamente:

* commerces
* services
* professionals
* professional_services
* availability_rules
* blocked_times
* customers
* bookings
* notification_log

Crear:

* foreign keys
* índices
* constraints
* triggers
* función `update_updated_at()`

---

### Fase 4 — QA obligatorio

Verificar:

* existencia de todas las tablas;
* existencia de todas las columnas;
* integridad referencial;
* índices;
* constraints;
* triggers;
* compatibilidad con el frontend;
* ausencia de referencias al schema legacy.

---

## Entregables

El agente deberá producir:

* `supabase/migrations/001_bootstrap.sql`
* `qa/reports/TR-001-db-audit.md`
* actualización de `docs/database/DB_SCHEMA.md`
* actualización de `CHANGELOG.md`

---

## Criterios de aceptación

Se considera completado cuando:

* el frontend puede ejecutarse sin errores de schema;
* todas las consultas encuentran las columnas esperadas;
* el QA de base finaliza sin inconsistencias;
* la base coincide exactamente con `DB_SCHEMA.md`.
