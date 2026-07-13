# TR-002 — Database Governance

## Tipo

Technical Request

---

## Objetivo

Definir un sistema formal de gobernanza para la base de datos de Zuturno.

A partir de este request, la base de datos debe tener una única fuente de verdad y un proceso controlado para cualquier modificación futura.

El objetivo es garantizar consistencia entre:

* Base de datos real de Supabase.
* Migraciones SQL.
* Código de la aplicación.
* Documentación.
* Protocolos QA.

---

## Problema detectado

Durante el desarrollo de Zuturno se identificaron inconsistencias entre:

* el schema existente en Supabase;
* el schema documentado;
* las consultas realizadas por el frontend.

Esto produjo errores como:

* `Could not find the 'description' column of 'services' in the schema cache`
* `Could not find the 'buffer_after_minutes' column of 'services' in the schema cache`

La causa raíz fue la coexistencia de múltiples fuentes de verdad.

---

## Principios

### Regla 1

La única fuente de verdad técnica será:

```text
supabase/migrations/
```

---

### Regla 2

Queda prohibido modificar tablas desde el panel de Supabase sin generar previamente una migración.

---

### Regla 3

Todo cambio estructural debe originarse mediante:

```text
Request
    ↓
Migration
    ↓
QA
    ↓
Deploy
```

---

### Regla 4

`docs/database/DB_SCHEMA.md` será un documento derivado.

No puede contener definiciones distintas de las migraciones.

---

## Estructura obligatoria

```text
supabase/

    migrations/

docs/

    database/

        DB_SCHEMA.md

qa/

    database/

        schema-audit.md
```

---

## QA obligatorio

Antes de aprobar cualquier release, ejecutar:

### Database Contract Audit

Verificar:

* existencia de tablas;
* existencia de columnas;
* foreign keys;
* índices;
* constraints;
* triggers;
* funciones;
* compatibilidad con el frontend;
* compatibilidad con el backend.

---

## Restricciones

Los agentes no pueden:

* modificar tablas manualmente;
* crear columnas sin migración;
* eliminar columnas sin request aprobado;
* modificar constraints sin auditoría;
* alterar migraciones históricas.

---

## Entregables

Crear:

```text
qa/database/schema-audit.md
```

Crear:

```text
docs/database/DB_SCHEMA.md
```

Definir:

* protocolo de auditoría;
* checklist de migraciones;
* checklist de deploy.

---

## Criterios de aceptación

El request se considera completado cuando:

* todas las modificaciones pasan por migraciones;
* existe una única fuente de verdad;
* QA detecta divergencias automáticamente;
* el frontend no produce errores de schema.
