# Changelog

## v1.0.0

2026-07-07

Primera versión completa de Zuturno — plataforma de gestión de turnos para pequeños comercios. Incluye autenticación, gestión de comercios/servicios/profesionales, disponibilidad, reservas, calendario, notificaciones por email y exportación de datos.

### Added

- **Fundación** (Slice 01): Next.js 16 App Router, Supabase SSR, Chakra UI v3, componentes compartidos (Button, Input, ToastProvider, ErrorBoundary, Loading), logger, validación de entorno, proxy de autenticación
- **Auth** (Slice 02): Registro, inicio de sesión, cierre de sesión, recuperación de contraseña, guards de ruta (`requireUser`, `requireCommerceAccess`)
- **Comercio** (Slice 03): Creación con slug único, perfil, contacto, ubicación, branding (logo + color), preferencias de notificación
- **Servicios** (Slice 04): CRUD con nombre, duración, precio, buffers (antes/después), activación
- **Profesionales** (Slice 05): CRUD con email, teléfono, categoría, asignación de servicios vía `professional_services`, activación
- **Disponibilidad** (Slice 06): Reglas semanales recurrentes por profesional, bloques de tiempo específicos, motor de cómputo de slots (`computeAvailableWindows`, `sliceIntoSlots`)
- **Descubrimiento público** (Slice 07): Landing page, búsqueda ILIKE de comercios, página pública de comercio con servicios y profesionales activos, flujo de reserva público
- **Motor de reservas** (Slice 08): Creación con validación de disponibilidad, upsert de cliente con dedup por teléfono, máquina de estados (pending → confirmed → in_progress → completed, any → cancelled), prevención de doble reserva
- **Calendario** (Slice 09): Vista semanal con grilla horaria (08:00–20:00), bloques de reserva coloreados por estado, creación manual, panel de detalle con acciones, navegación semanal
- **Notificaciones** (Slice 10): Plantillas HTML de email (confirmación, cancelación, recordatorio), despacho fire-and-forget con idempotencia vía `notification_log`, transporte pluggable
- **Exportaciones** (Slice 11): Generación de XLSX con ExcelJS, filtros por fecha (presets + manual), estado, profesional, servicio, descarga vía base64 + data URI
- **Navegación móvil** (Slice 12): Drawer lateral con menú de navegación completo en dashboard para viewports < lg
- **Calendar UX** (Slice 12): Highlight visual en reserva seleccionada (box-shadow + borde azul), toast de éxito al crear reserva manual
- **Documentación** (Slice 12): `docs/DB_SCHEMA.md` con DDL compilado de las 8 tablas, `PRODUCT.md` con visión completa del producto

### Changed

- Dashboard layout: header padding responsivo (`px={{ base: 14, lg: 6 }}`) para evitar superposición con hamburguesa móvil
- CalendarView: selección de booking ahora usa `zIndex: 10` + box-shadow azul

### Fixed

- Proxy no bloqueaba `/auth/callback` para usuarios no autenticados (rompía recuperación de contraseña)
- `parseFloat("abc")` insertaba NaN en coordenadas de ubicación
- Validación server-side de buffers no negativos y precio válido en servicios
- Ownership verification faltante en update de servicios y profesionales
- `getBlockedTimesByDateRange` usaba containment query en vez de overlap detection
- Search query no sanitizada permitía filter injection en Supabase `.or()`
- State lifecycle UI no visible en BookingCard (faltaban botones Confirm/Start/Complete)
- Validación de fecha futura ausente en creación de reservas
- `cancelBooking` no verificaba estado actual (permitía cancelar ya cancelado/completado)
- Calendar revalidation faltante en booking actions
- `data!` unsafe en `upsertCustomer` — podía tirar error si Supabase retornaba null
- Date parsing sin validación en `export-bookings` — `new Date(invalido).toISOString()` podía explotar

### Removed

- `services/actions/create-service.ts` y `update-service.ts` (reemplazados por `saveService` unificado)
- Dead barrel exports: `BookingInput`, `ServiceInput`, `ProfessionalInput`, `RuleInput`, `BlockedTimeInput`, `CommerceInput`, `ProfileInput`, `ContactInput`, `LocationInput`, `BrandingInput`, `NotificationsInput`
- Domain constants muertos: `AVAILABILITY_DOMAIN`, `PROFESSIONALS_DOMAIN`, `DISCOVERY_DOMAIN`, `NOTIFICATION_TYPES`
- Dead import de `BookingInput` en `BookingForm.tsx`

---

## v1.1.0

2026-07-12

### Added

- **TR-001 — Database Reset & Bootstrap**: Reset completo de base de datos (drop schema public cascade), recreación del schema canónico vía `supabase/migrations/001_bootstrap.sql`. Migración formal con función `update_updated_at()`, triggers, FKs, índices y constraints.
- **TR-002 — Database Governance**: Sistema formal de gobernanza. Migraciones como única fuente de verdad. Directorios `docs/database/DB_SCHEMA.md` y `qa/database/schema-audit.md`. Protocolo de auditoría, checklist de migraciones y checklist de deploy. Verificación de compatibilidad frontend (build exitoso). Reporte QA: `qa/reports/TR-002-governance-qa.md`.
- **TR-003 — RLS & Security Bootstrap**: 36 políticas RLS en 9 tablas. Función helper `is_commerce_owner()`. Modelo de permisos: público (lectura + reserva anónima), owner (CRUD completo), service_role (notificaciones). Permisos de roles (grants a anon, authenticated, service_role). Tests de seguridad: aislamiento entre comercios, acceso anónimo, flujo público de reservas. Reporte de seguridad: `qa/reports/TR-003-security-report.md`.
- **TR-004 — Calendar Toast flushSync Bugfix**: Reparación del error `flushSync was called from inside a lifecycle method` al crear reservas desde el calendario. Causa: `toaster.create()` llamado dentro de un useEffect durante el render cycle de React. Solución: `queueMicrotask` + ref guard para evitar loop infinito de toasts.

### Changed

- `docs/DB_SCHEMA.md` movido a `docs/database/DB_SCHEMA.md` como documento derivado de migraciones
- `docs/database/DB_SCHEMA.md` actualizado para reflejar el schema canónico exacto (sin notas de "pending")

### Fixed

- `updated_at` triggers ahora aplicados correctamente en 6 tablas
- Permisos de tabla restaurados tras drop schema (grants a anon, authenticated, service_role)
- Anonymous no podía insertar customers en flujo público de reservas — añadida política `Anonymous can insert customers`
- **CalendarView toast loop**: `flushSync` error al crear reserva desde el calendario. Ahora el toast se muestra una sola vez sin errores. (`src/domains/booking/components/CalendarView.tsx`)
- **CalendarView navigation warning**: `useActionState` llamado fuera de transición al navegar semanas. Envuelto en `startTransition` para eliminar el warning de consola. (`src/domains/booking/components/CalendarView.tsx`)

---

## v1.2.0

2026-07-13

### Added

- **Eliminación de reservas canceladas**: Nueva server action `delete-booking` que permite eliminar definitivamente una reserva con estado `cancelled`. Botón "Eliminar" visible en el panel de detalle del calendario solo para bookings cancelados. Verifica ownership del comercio antes de borrar. (`src/domains/booking/actions/delete-booking.ts`, `src/domains/booking/components/CalendarView.tsx`)
- **Email del cliente obligatorio**: El campo de correo electrónico ahora es obligatorio tanto en el formulario del calendario como en la validación server-side. (`src/domains/booking/components/CalendarView.tsx`, `src/domains/booking/actions/create-booking.ts`)
- **Dashboard Bento Grid**: Panel principal con 4 cards informativas (turnos del día, turnos de la semana, descargar reporte, bloques de tiempo) con efecto hover de elevación. Cada card redirige a su sección correspondiente. (`src/app/dashboard/DashboardGrid.tsx`, `src/app/dashboard/page.tsx`)
- **Brand color como color principal de UI**: El `brand_color` del comercio se usa ahora como color principal de botones primarios y acciones en el dashboard. Se implementa vía CSS variable `--brand` inyectada en el layout del dashboard y una actualización del componente `Button` compartido para que `variant="primary"` use `var(--brand)` en lugar de un `colorPalette` fijo. Los colores semánticos (rojo para peligro, verde para éxito, gris para neutral) se mantienen sin cambios. (`src/app/dashboard/layout.tsx`, `src/shared/components/Button.tsx`, `src/domains/booking/components/CalendarView.tsx`, `src/domains/exports/components/ExportForm.tsx`)
- **Avatar de comercio con iniciales**: Nuevo componente `Avatar` que muestra el logo del comercio si existe, o un círculo de color determinista con las iniciales del nombre. Se muestra en 3 lugares: panel principal (40px junto al nombre), sidebar del layout (36px junto al nombre/slug) y header superior (28px). Los colores se asignan de forma determinista según el nombre del comercio. (`src/shared/components/Avatar.tsx`, `src/app/dashboard/layout.tsx`, `src/app/dashboard/page.tsx`)

### Changed

- `create-booking.ts`: `start_datetime` ahora se normaliza con `toISOString()` antes de insertar en Supabase, eliminando la inconsistencia de timezone entre `start_datetime` (sin timezone, interpretado como UTC por Postgres) y `end_datetime` (con Z). Esto evita que reservas de 30min se almacenen con 3.5h de duración. (`src/domains/booking/actions/create-booking.ts`)
- `CalendarView.tsx`: `handleSlotClick` formatea el prefill del `datetime-local` usando componentes de hora local (`getFullYear`, `getMonth`, etc.) en vez de `toISOString()`, que convertía a UTC y mostraba la hora incorrecta en el input. (`src/domains/booking/components/CalendarView.tsx`)

### Fixed

- **Booking height incorrecto en calendario**: La duración de las reservas se calculaba incorrectamente porque `start_datetime` se insertaba como `"2026-07-13T10:00"` (sin timezone, interpretado como UTC por Postgres) mientras `end_datetime` se insertaba como `"2026-07-13T13:30:00.000Z"` (con Z). Postgres en zona UTC almacenaba: start=10:00 UTC, end=13:30 UTC → 3.5h de diferencia. Ahora ambos usan `toISOString()`. (`src/domains/booking/actions/create-booking.ts`)
- **Hydration error en CalendarView**: Los 3 usos de `toLocaleTimeString` sin locale fijo causaban discrepancia servidor/cliente (Node.js vs navegador formatean distinto). Reemplazados por `fmtTime()` con formateo manual. (`src/domains/booking/components/CalendarView.tsx`)

### Known Issues

- Sin feedback de éxito en 5 forms de settings (Profile, Contact, Location, Branding, Notifications)
- Sin recordatorios automáticos (templates listos, falta scheduler)
- **Datos existentes corruptos**: Reservas creadas antes de v1.2.0 tienen `start_datetime` y `end_datetime` inconsistentes (3.5h de diferencia real en DB). Requiere migración SQL para corregir bookings existentes. Ver `supabase/migrations/003_fix_booking_timezones.sql`.

---

## v1.5.0

2026-07-27

### Added

- **Readable slug URLs for booking flow**: La URL de reserva ahora usa slugs legibles derivados del nombre de servicio y profesional en vez de UUIDs. Formato: `/[slug]/book/[serviceSlug]/[professionalSlug]/[datetime]` donde datetime es `YYYYMMDDTHHmmZ`. (`src/shared/lib/slug.ts`, `src/app/(public)/[slug]/book/[serviceSlug]/[professionalSlug]/[datetime]/page.tsx`)
- **Booking confirmation route**: Nueva ruta `/[slug]/book/confirm/[id]` separada de la de creación para evitar conflicto de dynamic segments. (`src/app/(public)/[slug]/book/confirm/[id]/page.tsx`)
- **Commerce ownership verification on public actions**: Las acciones `publicConfirmBooking` y `publicCancelBooking` ahora verifican que la reserva pertenezca al comercio indicado antes de proceder. (`src/domains/booking/actions/public-confirm-booking.ts`, `src/domains/booking/actions/public-cancel-booking.ts`)
- **Calendar prompt tras confirmar reserva**: Al confirmar la reserva, se abre un diálogo preguntando si desea agregar el evento al calendario del sistema. Al aceptar, descarga un archivo `.ics` compatible con Google Calendar, Apple Calendar y Outlook. (`src/shared/lib/ics.ts`, `src/domains/booking/components/BookingConfirmation.tsx`, `src/app/(public)/[slug]/book/confirm/[id]/page.tsx`)

### Fixed

- **Timezone bug en slots públicos (HIGH)**: `combineDateTimeOffset` restaba el offset de timezone en vez de sumarlo, resultando en slots mostrados 6 horas desplazados para UTC-3. Renombrado a `localTimeToUTC` con signo correcto. Eliminada `toLocalDate` — los blocked times ya están en UTC en la DB. Day boundaries y filtro `now` ahora usan UTC verdadero. (`src/domains/booking/actions/get-available-slots.ts`)
- **Commerce ID missing en formularios públicos**: Ambos formularios de BookingConfirmation ahora incluyen `<input type="hidden" name="commerce_id">` para que las acciones server puedan verificar ownership. (`src/domains/booking/components/BookingConfirmation.tsx`)

### Changed

- `PublicBookingWidget` ahora genera URLs con slugs en vez de query params con UUIDs. (`src/domains/booking/components/PublicBookingWidget.tsx`)
- `BookingForm` redirige a `/book/confirm/${bookingId}` en vez de `/book/${bookingId}`. (`src/domains/booking/components/BookingForm.tsx`)
- `revalidatePath` en ambas acciones públicas actualizado a `/book/confirm/`. (`src/domains/booking/actions/public-confirm-booking.ts`, `src/domains/booking/actions/public-cancel-booking.ts`)

### Removed

- `src/app/(public)/[slug]/book/page.tsx` — route vieja con searchParams, reemplazada por la nueva estructura de slugs.

### QA

- Build: ✅
- TypeScript: ✅
- Rutas generadas: `ƒ /[slug]/book/[serviceSlug]/[professionalSlug]/[datetime]`, `ƒ /[slug]/book/confirm/[id]`
- Request docs: TR-010, TR-011, TR-012, TR-013

---

## v1.3.0

2026-07-13

### Added

- **Onboarding wizard con 3 pasos**: Nuevo flujo continuo en `/dashboard/commerce/new` que guía al usuario desde la creación del comercio hasta tener servicios y profesionales configurados. Incluye progress bar horizontal con 3 segmentos (Comercio → Servicios → Profesionales) que colorea los pasos completados/activo con el brand color y los pendientes en gris. Cada paso tiene botones Volver/Continuar, y Continuar se deshabilita hasta cumplir el mínimo requerido. (`src/domains/onboarding/components/OnboardingWizard.tsx`)
- **Server action para wizard**: `createCommerceWizard` que retorna `{ commerceId, slug }` en vez de hacer redirect, permitiendo que el wizard controle el flujo. (`src/domains/onboarding/actions/create-commerce-wizard.ts`)
- **Server action para obtener servicios**: `getCommerceServices` para que el paso 3 del wizard cargue los servicios creados. (`src/domains/onboarding/actions/get-commerce-services.ts`)
- **Prop `disabled` en Button compartido**: Ahora los botones pueden deshabilitarse visualmente sin usar `loading`. (`src/shared/components/Button.tsx`)

### Fixed

- **Checkboxes de servicios en ProfessionalForm**: Los checkboxes solo permitían seleccionar el primer servicio. Causa: Chakra v3's `Checkbox.HiddenInput` (Ark UI) no genera `<input type="checkbox" name="service_ids">` nativo, por lo que `formData.getAll("service_ids")` solo recibía un valor. Reemplazado por `<input type="checkbox">` nativo HTML con soporte de selección múltiple. (`src/domains/professionals/components/ProfessionalForm.tsx`)

---

## v1.4.0

2026-07-13

### Added

- **Public booking widget en landing**: Nuevo componente `PublicBookingWidget` en `/[slug]` que permite seleccionar servicio + profesional + fecha y ver slots disponibles sin salir de la página. Al hacer clic en un slot, redirige a `/[slug]/book` con los parámetros pre-seleccionados. (`src/domains/booking/components/PublicBookingWidget.tsx`, `src/app/(public)/[slug]/page.tsx`)
- **Self-serve booking management**: Página `/[slug]/book/[id]` ahora permite al cliente confirmar (pendiente → confirmada) o cancelar (cualquier estado → cancelada) su propia reserva sin autenticación. Nuevas server actions `publicConfirmBooking` y `publicCancelBooking` que operan solo con el ID de la reserva. (`src/domains/booking/components/BookingConfirmation.tsx`, `src/domains/booking/actions/public-confirm-booking.ts`, `src/domains/booking/actions/public-cancel-booking.ts`, `src/app/(public)/[slug]/book/[id]/page.tsx`)
- **Auto-refresh en CalendarView y BookingCard**: Al crear, cancelar, confirmar o eliminar una reserva, el calendario y la tarjeta de confirmación se refrescan automáticamente sin recarga manual. (`src/domains/booking/components/CalendarView.tsx`, `src/domains/booking/components/BookingCard.tsx`)
- **Atomic booking insert con unique constraint**: Nueva migration `003_atomic_booking_insert.sql` que agrega un partial unique index `idx_bookings_unique_active_slot` sobre `(professional_id, start_datetime)` para bookings no cancelados, y un RPC `insert_booking` que verifica disponibilidad e inserta atómicamente. Elimina la race condition TOCTOU. (`supabase/migrations/003_atomic_booking_insert.sql`, `src/domains/booking/actions/create-booking.ts`)
- **Validación professional→service en booking creation**: Al crear una reserva se verifica que el profesional esté asignado al servicio en la tabla `professional_services`. (`src/domains/booking/actions/create-booking.ts`)
- **Auth check en getCommerceServices**: La server action `getCommerceServices` ahora verifica autenticación y ownership del comercio antes de devolver servicios. (`src/domains/onboarding/actions/get-commerce-services.ts`)

### Fixed

- **TOCTOU race condition (HIGH)**: La verificación de disponibilidad y el insert de la reserva ahora son atómicos mediante el RPC `insert_booking`, respaldado por un partial unique index en la DB. Elimina la posibilidad de doble reserva bajo carga concurrente. (`supabase/migrations/003_atomic_booking_insert.sql`, `src/domains/booking/actions/create-booking.ts`)
- **Timezone bug en CalendarView**: `formatDate` usaba `toISOString().slice(0,10)` que devuelve fecha UTC. Reemplazado por `getFullYear/getMonth/getDate` local para mostrar fechas correctas en timezones positivas. (`src/domains/booking/components/CalendarView.tsx`)
- **Email no marcado como required en BookingForm**: Agregado `required` al `Field.Root` de correo electrónico en el formulario de reserva pública. (`src/domains/booking/components/BookingForm.tsx`)
- **Null dereference potencial en BookingConfirmation**: Accesos a `booking.service.name`, `booking.professional.name`, `booking.customer.name` ahora tienen fallbacks con optional chaining. (`src/domains/booking/components/BookingConfirmation.tsx`)
- **Botón "Confirmar Reserva" → "Crear Reserva"**: El texto del botón en BookingForm ahora refleja que la reserva se crea en estado `pending`, no `confirmed`. También se migró el import a `@/shared/components/Button`. (`src/domains/booking/components/BookingForm.tsx`)

### Changed

- `getAvailableSlotsForBooking` ahora acepta `timezoneOffset` del cliente y construye fechas con `Date.UTC()` para producir slots correctos independientemente de la timezone del servidor. (`src/domains/booking/actions/get-available-slots.ts`)
- `BookingForm` redirige a `/${slug}/book/{id}` en vez de `/book/{id}` tras crear la reserva. (`src/domains/booking/components/BookingForm.tsx`)
- `create-booking.ts` reemplazó `isSlotAvailable` + `insert` por `supabase.rpc("insert_booking")` para operación atómica. (`src/domains/booking/actions/create-booking.ts`)

### Removed

- Dependencia de `isSlotAvailable` en `create-booking.ts` — la verificación ahora es parte del RPC atómico.

### Known Issues

- Sin feedback de éxito en 5 forms de settings (Profile, Contact, Location, Branding, Notifications)
- Sin recordatorios automáticos (templates listos, falta scheduler)
- **Datos existentes corruptos**: Reservas creadas antes de v1.2.0 tienen `start_datetime` y `end_datetime` inconsistentes (3.5h de diferencia real en DB). Requiere migración SQL para corregir bookings existentes. Ver `supabase/migrations/003_fix_booking_timezones.sql`.

