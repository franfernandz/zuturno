# TR-012 — URL Redesign: Readable Slugs for Booking Flow

## Tipo

Feature + Refactor

---

## Problema

La URL del booking público exponía UUIDs y timestamps en texto plano:

```
/barberia-prueba/book?service=99293cea-ed9c-43d6-8634-fa151f5327e6&professional=33376c24-9dc7-4f86-8c52-6a172a05f9e2&start=2026-07-27T14:00:00.000Z
```

Problemas:
- UUIDs son ilegibles y expuestos en la barra de direcciones
- El timestamp ISO expone el formato interno del sistema
- La URL no es amigable para compartir o bookmarkar
- Conflicto de rutas: `/book/[id]` (confirmación) y `/book?service=...` (nueva reserva) compartían el segmento `/book/`

## Solución

Rediseñar la URL usando slugs legibles derivados de nombres de servicio y profesional:

```
/barberia-prueba/book/corte-de-cabello/juan-perez/20260727T1400Z
```

### Componentes de la nueva URL

| Segmento | Ejemplo | Descripción |
|----------|---------|-------------|
| `[slug]` | `barberia-prueba` | Slug del commerce (ya existía) |
| `book` | `book` | Fijo |
| `[serviceSlug]` | `corte-de-cabello` | Nombre del servicio slugificado |
| `[professionalSlug]` | `juan-perez` | Nombre del profesional slugificado |
| `[datetime]` | `20260727T1400Z` | UTC compacto: `YYYYMMDDTHHmmZ` |

### Resolución de conflictos de rutas

El segmento `/book/[id]` (confirmación de reserva) chocaba con `/book/[serviceSlug]` (nueva reserva) porque ambos son dynamic segments en el mismo nivel. Solución:

- **Nueva reserva**: `/book/[serviceSlug]/[professionalSlug]/[datetime]`
- **Confirmación**: `/book/confirm/[id]`

### Flujo completo

1. Usuario selecciona servicio + profesional + fecha en `PublicBookingWidget`
2. Al hacer clic en un slot, `handleSlotClick` construye la URL con slugs
3. Server component `[serviceSlug]/[professionalSlug]/[datetime]/page.tsx`:
   - Parsea `datetime` con regex `^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})Z$`
   - Busca servicio y profesional por `slugify(name) === routeParam`
   - Si no encuentra → `notFound()`
   - Pasa UUIDs internos a `BookingForm`
4. Al crear la reserva, redirige a `/book/confirm/[uuid]`

### Función slugify

Nueva utilidad `src/shared/lib/slug.ts`:
- Normalización NFD para remover tildes (á → a)
- Lowercase, espacios → guiones, guiones consecutivos → uno solo
- Sin checks de uniqueness en DB (los nombres de servicio/profesional son únicos por comercio)

## Archivos nuevos

1. `src/shared/lib/slug.ts` — Función `slugify()` reutilizable
2. `src/app/(public)/[slug]/book/[serviceSlug]/[professionalSlug]/[datetime]/page.tsx` — Server component que resuelve slugs → UUIDs

## Archivos modificados

3. `src/domains/booking/components/PublicBookingWidget.tsx` — `handleSlotClick` genera URL con slugs en vez de query params
4. `src/domains/booking/components/BookingForm.tsx` — Redirección a `/book/confirm/` en vez de `/book/`
5. `src/domains/booking/actions/public-confirm-booking.ts` — `revalidatePath` actualizado a `/book/confirm/`
6. `src/domains/booking/actions/public-cancel-booking.ts` — `revalidatePath` actualizado a `/book/confirm/`

## Archivos eliminados

7. `src/app/(public)/[slug]/book/page.tsx` — Route vieja con searchParams (reemplazada)

## Restricciones

- No modificar schema
- No crear migraciones
- No agregar dependencias

## QA

- Build: ✅
- TypeScript: ✅
- Rutas generadas en build:
  - `ƒ /[slug]/book/[serviceSlug]/[professionalSlug]/[datetime]`
  - `ƒ /[slug]/book/confirm/[id]`
- Sin conflicto de dynamic segments
