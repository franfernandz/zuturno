# QA Report Consolidado — Slices 01–12 + DB Schema

> Fecha: 2026-07-07
> Estado: PASS condicional (con hallazgos P1–P3 documentados)

---

## 1. Verificación de Fixes Anteriores

Todos los fixes requeridos en QA reports previos (slices 01–09) están **aplicados y verificados** en el código actual:

| Slice | Fix | Ubicación | Status |
|-------|-----|-----------|--------|
| 02 | Proxy no bloquea `/auth/callback` | `proxy.ts:4-25` | ✅ |
| 03 | `parseCoord()` evita NaN en lat/lng | `update-location.ts:8-12` | ✅ |
| 04 | 6 fixes: validaciones + ownership + UI errors | `save-service.ts`, `ServiceCard.tsx` | ✅ |
| 05 | Ownership verification en update | `save-professional.ts:49-58` | ✅ |
| 06 | Overlap query corregido | `get-blocked-times.ts:51-52` | ✅ |
| 07 | Sanitización de búsqueda + import removido | `search-commerces.ts:5` | ✅ |
| 08 | 4 fixes: state lifecycle UI, future-date, ownership, cancel guard | `BookingCard.tsx`, `create-booking.ts`, `cancel-booking.ts` | ✅ |
| 09 | Calendar revalidation en 3 booking actions | `create-booking.ts:144`, `update-booking-status.ts:72`, `cancel-booking.ts:69` | ✅ |
| 09 | Selection highlight + success toast | `CalendarView.tsx:420-426`, `CalendarView.tsx:124` | ✅ |
| 10 | Sin fixes requeridos | — | ✅ |
| 11 | Sin fixes requeridos | — | ✅ |
| 12 | Sin fixes requeridos | — | ✅ |

---

## 2. Límites Arquitectónicos

### Violaciones encontradas (7)

| # | Archivo | Línea | Import | Source → Target |
|---|---------|-------|--------|-----------------|
| 1 | `professionals/components/ProfessionalCard.tsx` | 9 | `type { Service } from "@/domains/services/types"` | `professionals/components` → `services` |
| 2 | `professionals/components/ProfessionalList.tsx` | 1 | `{ getServicesByCommerce } from "@/domains/services/lib/get-services"` | `professionals/components` → `services` |
| 3 | `professionals/components/ProfessionalList.tsx` | 5 | `type { Service } from "@/domains/services/types"` | `professionals/components` → `services` |
| 4 | `professionals/components/ProfessionalForm.tsx` | 16 | `type { Service } from "@/domains/services/types"` | `professionals/components` → `services` |
| 5 | `availability/components/BlockedTimeForm.tsx` | 7 | `type { Professional } from "@/domains/professionals/types"` | `availability/components` → `professionals` |
| 6 | `availability/components/WeeklyRulesForm.tsx` | 14 | `type { Professional } from "@/domains/professionals/types"` | `availability/components` → `professionals` |
| 7 | `discovery/lib/search-commerces.ts` | 2 | `type { Commerce } from "@/domains/commerce/types"` | `discovery` → `commerce` |

**Análisis**: Las violaciones 1–6 son componentes que importan tipos de otro dominio directamente. La regla actual solo permite imports desde `lib/`. En la práctica, los componentes necesitan esos tipos para renderizar. La solución correcta es **ajustar la regla** para permitir `components/` → tipos de dominio vecino, o bien rutear los tipos a través del `lib/` del propio dominio. Recomendación: extender la regla (es una limitación del protocolo, no del código).

La violación 7 es más significativa: `discovery` importa `Commerce` de `commerce`. Para mantener discovery aislado, `search-commerces.ts` debería definir su propio tipo local con solo los campos que necesita (`slug`, `name`, `city`, `state`, `country`).

---

## 3. DB Schema — Alineación Código vs DDL

| Tabla | Código coincide con DDL? | Observación |
|-------|-------------------------|-------------|
| `commerces` | ✅ | Usa `owner_user_id` (columna renombrada). DDL en `docs/DB_SCHEMA.md` incluye migration. |
| `services` | ✅ | 11/11 columnas |
| `professionals` | ✅ | 9/9 columnas |
| `professional_services` | ✅ | Sin type dedicado, usado inline |
| `availability_rules` | ✅ | 7/7 columnas |
| `blocked_times` | ✅ | 5/5 columnas (sin `updated_at` — ok) |
| `customers` | ✅ | 7/7 columnas |
| `bookings` | ✅ | Check constraint status coincide con `BOOKING_STATUSES` |
| `notification_log` | ✅ | 8/8 columnas |

**Pendiente**: `updated_at` trigger no aplicado en DB (no afecta al código).

---

## 4. Hallazgos por Prioridad

### P1 — Alto

| # | Hallazgo | Archivo | Impacto |
|---|----------|---------|---------|
| H1 | **Dead code**: `create-service.ts` y `update-service.ts` exportados pero nunca llamados. `saveService` maneja ambos casos. | `services/actions/create-service.ts`, `services/actions/update-service.ts` | Código muerto mantenido; puede confundir |
| H2 | **Unsafe non-null assertion**: `return data!` puede tirar si Supabase retorna null en insert. | `booking/lib/get-customers.ts:83` | Posible 500 en runtime |

### P2 — Medio

| # | Hallazgo | Archivo | Impacto |
|---|----------|---------|---------|
| M1 | **Date parsing sin validación**: `new Date(startDate).toISOString()` explota con string inválido | `exports/actions/export-bookings.ts:40-41` | 500 si el input es inválido |
| M2 | **6 tipos exportados no usados**: `BookingInput`, `ServiceInput`, `ProfessionalInput`, `RuleInput`, `BlockedTimeInput`, más todos los `CommerceInput` types | Múltiples `types.ts` + `index.ts` | Ruido en barrel exports |
| M3 | **5 funciones exportadas no usadas**: `getBlockedTimesByDateRange`, `getServiceById`, `getProfessionalById`, `getAvailableSlots`, `safeAction` | Varios `lib/` + `shared/lib/safe-action.ts` | Dead code |
| M4 | **6 constantes exportadas no usadas**: `AVAILABILITY_DOMAIN`, `PROFESSIONALS_DOMAIN`, `DISCOVERY_DOMAIN`, `NOTIFICATION_TYPES` (array), `cn()` utility | Varios `index.ts`, `shared/utils/cn.ts` | Ruido |
| M5 | **Dead import**: `BookingInput` importado en `BookingForm.tsx` pero no usado en el componente | `booking/components/BookingForm.tsx:14` | Warning silencioso |

### P3 — Bajo

| # | Hallazgo | Archivo |
|---|----------|---------|
| L1 | **`as any` spreads**: `Button.tsx` y `Input.tsx` pierden type safety en props HTML | `shared/components/Button.tsx:53`, `Input.tsx:20` |
| L2 | **Supabase join type assertions**: 6 archivos usan `Record<string, unknown>` con casts, bypassing type checking | `get-bookings.ts`, `get-rules.ts`, `get-blocked-times.ts`, `dispatch.ts`, `get-export-data.ts` |
| L3 | **`safe-action.ts` nunca usado**: Utility wrapper para server actions, 0 consumidores | `shared/lib/safe-action.ts` |
| L4 | **Sin feedback de éxito**: 5 forms de settings no muestran toast/confirmación al guardar | `ProfileForm`, `ContactForm`, `LocationForm`, `BrandingForm`, `NotificationsForm` |

### P4 — Nota

| # | Hallazgo |
|---|----------|
| N1 | DB `updated_at` trigger no aplicado (ops note) |
| N2 | Barrel exports incompletos: la mayoría de páginas importan directamente de `lib/` y `actions/`, no del barrel |

---

## 5. Resumen

| Categoría | Resultado |
|-----------|-----------|
| Fixes previos | ✅ 100% aplicados |
| Límites arquitectónicos | ⚠️ 7 violaciones (5 son regla muy restrictiva, 1 real en discovery) |
| DB Schema alignment | ✅ 100% |
| Type safety | ⚠️ 2 P1, 1 P3 |
| Dead code | ⚠️ 2 P1, múltiples P2 |
| Error handling | ⚠️ 1 P2 (date parsing), 1 P3 (settings forms) |

**Veredicto**: PASS condicional. Ningún P0. Los hallazgos P1 (dead code files y unsafe assertion) deberían corregirse antes del próximo slice. El resto puede ir a backlog.

---

## 6. Fixes Requeridos

### H1 — Remove dead action files
- Eliminar `src/domains/services/actions/create-service.ts`
- Eliminar `src/domains/services/actions/update-service.ts`
- Actualizar barrel exports en `src/domains/services/index.ts`

### H2 — Fix unsafe assertion
- En `booking/lib/get-customers.ts:83`, cambiar `return data!` por manejo de null/undefined

### M1 — Fix date parsing
- En `exports/actions/export-bookings.ts:40-41`, agregar try/catch o validación antes de `toISOString()`

### M5 — Remove dead import
- En `booking/components/BookingForm.tsx:14`, remover import de `BookingInput`

### Architecture — Fix discovery isolation
- En `discovery/lib/search-commerces.ts`, reemplazar `import type { Commerce }` con tipo local que solo incluya los campos necesarios para search
