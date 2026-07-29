# Release Notes — v1.5.0

## Resumen

Correcciones de seguridad, fix crítico de timezone, rediseño de URLs y nuevo diálogo de calendario para el flujo de reserva pública. Esta versión resuelve los 2 bugs de alta severidad identificados en el reporte QA, renueva la estructura de URLs para ser más legible y agrega la opción de agregar la reserva al calendario del sistema tras confirmarla.

## Problemas corregidos

### Bug #10 — Timezone en slots públicos (HIGH)

Los horarios disponibles en el widget de reserva se mostraban con un desplazamiento de 6 horas para comercios en UTC-3. La función que convertía hora local a UTC **restaba** el offset en vez de sumarlo.

**Impacto**: Un servicio de 09:00 a 18:00 mostraba slots desde las 03:00 a.m., y la reserva se creaba con la hora incorrecta en la base de datos.

**Corrección**: La lógica de computation ahora trabaja enteramente en UTC verdadero. Se eliminó la función `toLocalDate` que convertía horarios de bloqueo innecesariamente.

### Bug #11 — Verificación de ownership en acciones públicas (HIGH)

Las acciones `publicConfirmBooking` y `publicCancelBooking` no verificaban que la reserva perteneciera al comercio. Cualquier persona con el UUID de una reserva podía cancelarla o confirmarla directamente.

**Corrección**: Ahora se envía el `commerce_id` del comercio en los formularios y se verifica server-side antes de ejecutar cualquier cambio de estado.

## Nuevas funcionalidades

### URLs legibles para reserva

La URL de reserva ahora usa slugs derivados de los nombres en vez de UUIDs y timestamps:

| Antes | Ahora |
|-------|-------|
| `/barberia-prueba/book?service=99293cea...&professional=33376c24...&start=2026-07-27T14:00:00.000Z` | `/barberia-prueba/book/corte-de-cabello/juan-perez/20260727T1400Z` |

**Ventajas**:
- URLs limpias y fáciles de compartir
- Sin exponer UUIDs internos en la barra de direcciones
- Timestamps en formato compacto `YYYYMMDDTHHmmZ`
- Resolución de conflicto de rutas entre creación y confirmación

### Agregar reserva al calendario del sistema

Al confirmar la reserva, aparece un diálogo preguntando si desea agregar el evento al calendario del sistema. Al hacer clic en "Agregar al calendario", se descarga un archivo `.ics` que se abre automáticamente en Google Calendar, Apple Calendar o Outlook.

El archivo incluye: servicio, profesional, fecha, hora, datos del cliente y nombre del comercio.

### Nueva ruta de confirmación

La página de confirmación de reserva ahora vive en `/[slug]/book/confirm/[id]` en vez de `/[slug]/book/[id]`, resolviendo el conflicto de dynamic segments de Next.js.

## Archivos modificados

- `src/domains/booking/actions/get-available-slots.ts` — Fix timezone
- `src/domains/booking/actions/public-confirm-booking.ts` — Verificación de ownership
- `src/domains/booking/actions/public-cancel-booking.ts` — Verificación de ownership
- `src/domains/booking/components/PublicBookingWidget.tsx` — URLs con slugs
- `src/domains/booking/components/BookingForm.tsx` — Redirección a `/book/confirm/`
- `src/domains/booking/components/BookingConfirmation.tsx` — Hidden inputs `commerce_id` + diálogo calendario

## Archivos nuevos

- `src/shared/lib/slug.ts` — Función `slugify()` reutilizable
- `src/shared/lib/ics.ts` — Generación y descarga de archivos ICS
- `src/app/(public)/[slug]/book/[serviceSlug]/[professionalSlug]/[datetime]/page.tsx` — Server component que resuelve slugs
- `src/app/(public)/[slug]/book/confirm/[id]/page.tsx` — Página de confirmación

## Archivos eliminados

- `src/app/(public)/[slug]/book/page.tsx` — Route vieja con searchParams

## QA

- Build: ✅
- TypeScript: ✅
- Rutas generadas en build:
  - `ƒ /[slug]/book/[serviceSlug]/[professionalSlug]/[datetime]`
  - `ƒ /[slug]/book/confirm/[id]`
- Request docs: TR-010, TR-011, TR-012, TR-013

## Próximas mejoras

- Corrección de datos existentes con timezone inconsistente (v1.2.0)
- Feedback de éxito en formularios de settings
- Recordatorios automáticos a clientes
