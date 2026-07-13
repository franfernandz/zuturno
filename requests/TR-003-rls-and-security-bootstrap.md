# TR-003 — RLS & Security Bootstrap

## Tipo

Technical Request

---

## Objetivo

Reconstruir completamente las políticas de Row Level Security (RLS) de Zuturno luego del reinicio de la base de datos.

El objetivo es garantizar:

* aislamiento total entre comercios;
* acceso público únicamente a los recursos necesarios para el flujo de reservas;
* acceso exclusivo del propietario a la operación interna;
* compatibilidad con el frontend y el sistema de autenticación de Supabase.

---

## Contexto

Durante el bootstrap de la nueva base de datos se ejecutó:

```sql
drop schema public cascade;
create schema public;
```

Como consecuencia, todas las políticas RLS, permisos y configuraciones de seguridad fueron eliminadas.

---

## Modelo de permisos

### Público

Puede leer:

* services
* professionals
* bookings

---

### Propietario del comercio

Puede leer y modificar:

* commerces
* services
* professionals
* availability_rules
* blocked_times
* customers
* bookings
* notification_log

---

### Backend / service_role

Puede operar sobre:

* notification_log
* procesos automáticos
* tareas internas

---

## Restricciones

Los agentes no pueden:

* desactivar RLS;
* utilizar políticas globales;
* permitir acceso cruzado entre comercios;
* introducir bypass de autenticación;
* modificar el schema.

---

## Implementación

Crear la migración:

```text
supabase/migrations/002_rls_bootstrap.sql
```

---

## QA obligatorio

Verificar:

* que un propietario solo pueda acceder a su comercio;
* que un comercio no pueda acceder a datos ajenos;
* que usuarios anónimos solo puedan leer recursos públicos;
* que la creación de reservas funcione;
* que los procesos automáticos sigan operativos.

---

## Criterios de aceptación

El request se considera completado cuando:

* todas las tablas tienen RLS habilitado;
* las políticas reflejan el modelo de negocio;
* el onboarding funciona correctamente;
* el flujo completo de reservas puede ejecutarse.

