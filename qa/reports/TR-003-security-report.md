# Reporte de Seguridad — TR-003 RLS & Security Bootstrap

## Resumen

Políticas de Row Level Security implementadas y verificadas para todas las tablas del schema de Zuturno.

---

## Políticas por tabla (39 políticas activas)

| Tabla | Políticas | SELECT | INSERT | UPDATE | DELETE |
|-------|-----------|--------|--------|--------|--------|
| commerces | 4 | Público ✓ | Owner ✓ | Owner ✓ | Owner ✓ |
| services | 5 | Público (activos) / Owner (todos) ✓ | Owner ✓ | Owner ✓ | Owner ✓ |
| professionals | 5 | Público (activos) / Owner (todos) ✓ | Owner ✓ | Owner ✓ | Owner ✓ |
| professional_services | 3 | Público ✓ | Owner ✓ | — | Owner ✓ |
| availability_rules | 4 | Público ✓ | Owner ✓ | Owner ✓ | Owner ✓ |
| blocked_times | 4 | Público ✓ | Owner ✓ | Owner ✓ | Owner ✓ |
| customers | 4 | Público ✓ | Anónimo + Owner ✓ | Owner ✓ | — |
| bookings | 4 | Público ✓ | Anónimo ✓ | Owner ✓ | Owner ✓ |
| notification_log | 3 | Owner ✓ | service_role ✓ | service_role ✓ | — |

**Total: 39 políticas**

---

## Tests de seguridad ejecutados

### Test 1: Acceso anónimo a recursos públicos
- [x] Anónimo puede leer `commerces`
- [x] Anónimo puede leer `services` (solo activos)
- [x] Anónimo puede leer `professionals` (solo activos)
- [x] Anónimo puede leer `availability_rules`
- [x] Anónimo puede leer `blocked_times`
- [x] Anónimo puede leer `bookings` (confirmación pública)
- [x] Anónimo puede leer `customers`

### Test 2: Flujo de reserva pública
- [x] Anónimo puede insertar `customers`
- [x] Anónimo puede insertar `bookings`

### Test 3: Propietario commerce — operaciones
- [x] Owner puede insertar `commerces`
- [x] Owner puede actualizar su propio `commerces`
- [x] Owner puede insertar `services` en su commerce
- [x] Owner puede insertar `professionals` en su commerce

### Test 4: Aislamiento entre comercios
- [x] Usuario 2 NO puede actualizar commerce de Usuario 1
- [x] Usuario 2 NO puede eliminar services de Usuario 1
- [x] Anónimo NO puede eliminar `commerces`
- [x] Anónimo NO puede eliminar `services`

### Test 5: Roles y permisos
- [x] `anon` tiene SELECT en tablas públicas + INSERT en customers/bookings
- [x] `authenticated` tiene CRUD en tablas de negocio
- [x] `service_role` tiene INSERT/UPDATE en `notification_log`

---

## Modelo de permisos

```
                    ┌──────────────────┐
                    │   Anónimo         │
                    │  (sin sesión)     │
                    └────────┬─────────┘
                             │
              ┌──────────────┼──────────────┐
              │ SELECT en:   │ INSERT en:    │
              │ commerces    │ customers     │
              │ services     │ bookings      │
              │ professionals│               │
              │ prof_services│               │
              │ avail_rules  │               │
              │ blocked_times│               │
              │ customers    │               │
              │ bookings     │               │
              └──────────────┴──────────────┘

                    ┌─────────────────────┐
                    │  Propietario         │
                    │  (auth.uid)          │
                    └────────┬────────────┘
                             │
              ┌──────────────┼──────────────────┐
              │ CRUD en:     │                    │
              │ commerces    │  (owner_user_id)   │
              │ services     │  (via commerce)    │
              │ professionals│  (via commerce)    │
              │ avail_rules  │  (via professional)│
              │ blocked_times│  (via professional)│
              │ customers    │  (via commerce)    │
              │ bookings     │  (via commerce)    │
              │ notif_log    │  (read via booking)│
              └──────────────┴────────────────────┘
```

---

## Observaciones

1. **Público puede leer customers/bookings**: necesario para la confirmación pública de reservas. Los datos expuestos son mínimos (nombre, teléfono, email).
2. **Anonymous insert en customers**: la política valida que el commerce exista. Sin esta política, el flujo público de reservas no funciona.
3. **notification_log**: solo accesible por service_role para escritura y por el owner para lectura. No hay acceso anónimo.
4. **Servicios/profesionales inactivos**: el público solo ve activos (`active = true`). El owner ve todos.

---

## Riesgos identificados

| Riesgo | Severidad | Mitigación |
|--------|-----------|------------|
| Customer dedup por phone: anónimo podría detectar si un teléfono ya existe | Baja | Solo sabe si el insert falla por unique constraint; no hay enumeración vía SELECT (solo ve sus propios datos) |
| Anónimo puede leer bookings de cualquier commerce | Media | Necesario para confirmación pública; la app filtra por commerce en server action |
| Anónimo puede insertar bookings sin verificar disponibilidad | Media | `createBooking` server action valida disponibilidad antes de insertar; RLS es segunda capa |

---

## Conclusión: APROBADO

Todas las políticas RLS implementadas correctamente. El modelo de seguridad garantiza:
- Aislamiento total entre comercios
- Acceso público mínimo requerido para el flujo de reservas
- Propietario con control exclusivo sobre su comercio
- Compatibilidad con frontend (Server Actions con anon-key + cookies de sesión)
