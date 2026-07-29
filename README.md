# Zuturno

Plataforma de gestión de turnos para pequeños comercios. Los comercios crean su perfil público con servicios, profesionales y horarios; los clientes reservan turnos sin registrarse.

## Stack

- **Framework**: Next.js 16 (App Router, Turbopack)
- **UI**: React 19 + Chakra UI v3
- **Backend**: Server Actions + Supabase (PostgreSQL)
- **Infra**: Supabase (auth, RLS, RPC)

## Últimos cambios (v1.5.0)

### Timezone fix (HIGH)
Slots disponibles se mostraban 6 horas desplazados para UTC-3. La función `combineDateTimeOffset` restaba el offset en vez de sumarlo. Renombrada a `localTimeToUTC` con signo corregido. (`get-available-slots.ts`)

### Seguridad en acciones públicas (HIGH)
`publicConfirmBooking` y `publicCancelBooking` ahora verifican que la reserva pertenezca al comercio vía `commerce_id` en FormData. (`BookingConfirmation.tsx`, ambas server actions)

### URLs legibles
Las rutas de reserva ahora usan slugs en vez de UUIDs:

```
/barberia-prueba/book/corte-de-cabello/juan-perez/20260727T1400Z
```

Formato: `/[slug]/book/[serviceSlug]/[professionalSlug]/[datetime]` con datetime en `YYYYMMDDTHHmmZ`. (`slug.ts`, ruta nueva)

### Calendario del sistema
Al confirmar la reserva, aparece un diálogo preguntando si desea agregar el evento al calendario. Al aceptar, descarga un archivo `.ics` compatible con Google Calendar, Apple Calendar y Outlook. (`ics.ts`, `BookingConfirmation.tsx`)

## Rutas públicas

| Ruta | Descripción |
|------|-------------|
| `/[slug]` | Landing page del comercio |
| `/[slug]/book/[service]/[professional]/[datetime]` | Nueva reserva |
| `/[slug]/book/confirm/[id]` | Confirmación de reserva |
| `/search` | Búsqueda de comercios |

## Rutas del dashboard

| Ruta | Descripción |
|------|-------------|
| `/dashboard` | Panel principal |
| `/dashboard/commerce/new` | Onboarding (3 pasos) |
| `/dashboard/commerce/[slug]/bookings` | Reservas |
| `/dashboard/commerce/[slug]/calendar` | Calendario semanal |
| `/dashboard/commerce/[slug]/services` | Servicios |
| `/dashboard/commerce/[slug]/professionals` | Profesionales |
| `/dashboard/commerce/[slug]/availability` | Disponibilidad |
| `/dashboard/commerce/[slug]/exports` | Exportación XLSX |
| `/dashboard/commerce/[slug]/settings` | Configuración |

## Request docs

- `requests/TR-010-timezone-fix-public-slots.md`
- `requests/TR-011-security-commerce-ownership-verification.md`
- `requests/TR-012-url-redesign-readable-slugs.md`
- `requests/TR-013-calendar-integration-ics-download.md`
