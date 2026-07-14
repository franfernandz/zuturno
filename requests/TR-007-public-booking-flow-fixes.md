# TR-007 — Public Booking Flow, Atomic Insert, QA Bugfixes

## Tipo

Feature + Bugfix

---

## Issues cubiertos

### 1. Public booking widget en landing page

**Síntoma**: La página pública `/[slug]` mostraba servicios y profesionales pero no permitía iniciar una reserva. El usuario debía navegar manualmente a `/[slug]/book`.

**Solución**: Nuevo componente `PublicBookingWidget` que se renderiza inline en `/[slug]`. Incluye:
- Selector nativo de servicio (`<select>`) — filtra profesionales automáticamente según assignment
- Selector nativo de profesional
- Input de fecha (`<input type="date">`)
- Botón "Ver Horarios" que consulta slots disponibles vía `getAvailableSlotsForBooking`
- Grilla de slots cliqueables que redirigen a `/[slug]/book?service=X&professional=Y&start=Z`

**Consideraciones técnicas**: `getAvailableSlotsForBooking` acepta `year/month/day` + `timezoneOffset` del cliente para construir fechas en UTC, evitando el error de servidores en UTC que producen slots incorrectos para zonas horarias negativas (América Latina).

**Archivos:**
- `src/domains/booking/components/PublicBookingWidget.tsx` — nuevo componente cliente
- `src/domains/booking/actions/get-available-slots.ts` — timezone-aware slot computation
- `src/app/(public)/[slug]/page.tsx` — integra widget

### 2. Self-serve booking management (confirmar/cancelar)

**Síntoma**: Tras crear una reserva, el cliente no tenía forma de confirmar o cancelar por su cuenta.

**Solución**: La página `/[slug]/book/[id]` ahora renderiza `BookingConfirmation`, un componente cliente que permite al cliente confirmar (si está `pending`) o cancelar (si no está `completed`/`cancelled`). Usa `useActionState` + `router.refresh()` para feedback inmediato.

**Nuevas server actions públicas** (sin auth, solo booking ID):
- `publicConfirmBooking`: cambia status `pending` → `confirmed`
- `publicCancelBooking`: cambia cualquier status no terminal → `cancelled`

**Seguridad**: Las acciones validan que la reserva exista y que el status actual permita la transición. La seguridad se basa en la no-adivinabilidad del UUID.

**Archivos:**
- `src/domains/booking/components/BookingConfirmation.tsx` — nuevo componente
- `src/domains/booking/actions/public-confirm-booking.ts` — nueva server action
- `src/domains/booking/actions/public-cancel-booking.ts` — nueva server action
- `src/app/(public)/[slug]/book/[id]/page.tsx` — ahora usa BookingConfirmation

### 3. Auto-refresh en CalendarView y BookingCard

**Síntoma**: El calendario no se refrescaba tras confirmar, cancelar o eliminar una reserva.

**Causa raíz**: Los `useEffect` que detectaban cambios en `cancelState`/`deleteState`/`updateState` usaban refs (`prevCancelError`, etc.) con valor inicial `null`. En el primer cambio exitoso (`error: null`), la comparación `null !== null` siempre era `false`, por lo que el effect nunca disparaba `router.refresh()`.

**Solución**: Eliminar las refs de tracking y simplificar los effects a `if (state.error === null) router.refresh()`.

**Archivos:**
- `src/domains/booking/components/CalendarView.tsx` — effects simplificados
- `src/domains/booking/components/BookingCard.tsx` — `router.refresh()` en wrappers de `useActionState`

### 4. TOCTOU race condition en booking creation (HIGH)

**Síntoma**: Bajo carga concurrente, dos usuarios podían agendar el mismo slot. La verificación de disponibilidad (`isSlotAvailable`) y el insert eran dos operaciones separadas no atómicas.

**Solución**: Crear un RPC PostgreSQL `insert_booking` que verifica disponibilidad e inserta atómicamente, respaldado por un partial unique index `idx_bookings_unique_active_slot` sobre `(professional_id, start_datetime)` que solo aplica a bookings no cancelados. Este es el único cambio de schema/migration del release.

**Archivos:**
- `supabase/migrations/003_atomic_booking_insert.sql` — partial unique index + RPC
- `src/domains/booking/actions/create-booking.ts` — ahora usa `supabase.rpc("insert_booking")`

### 5. Validación professional→service en booking creation

**Síntoma**: Se podía crear una reserva para un profesional no asignado al servicio seleccionado.

**Solución**: Query a `professional_services` después de validar profesional y servicio individualmente.

**Archivos:**
- `src/domains/booking/actions/create-booking.ts`

### 6. Auth check en getCommerceServices

**Síntoma**: Cualquier usuario (incluso no autenticado) podía enumerar servicios de cualquier comercio llamando directamente a `getCommerceServices`.

**Solución**: Agregado `supabase.auth.getUser()` + verificación de ownership (`owner_user_id`) antes de devolver datos.

**Archivos:**
- `src/domains/onboarding/actions/get-commerce-services.ts`

### 7. Timezone bug en CalendarView formatDate

**Síntoma**: `formatDate` usaba `toISOString().slice(0,10)` que devuelve fecha UTC. En timezones con offset positivo, una fecha a medianoche local se mostraba como el día anterior.

**Solución**: Reemplazar con `getFullYear/getMonth/getDate` para formatear en hora local.

**Archivos:**
- `src/domains/booking/components/CalendarView.tsx`

### 8. Email required en BookingForm

**Síntoma**: El servidor requería email, pero el formulario no lo marcaba como `required`.

**Solución**: Agregado `required` al `Field.Root` del email en el formulario público de reserva.

**Archivos:**
- `src/domains/booking/components/BookingForm.tsx`

### 9. Null dereference en BookingConfirmation

**Síntoma**: Si los registros relacionados (service, professional, customer) se eliminaban, acceder a `.name` sobre null lanzaba runtime error.

**Solución**: Reemplazar accesos directos con optional chaining + fallback strings.

**Archivos:**
- `src/domains/booking/components/BookingConfirmation.tsx`

### 10. Botón "Confirmar" → "Crear" + import inconsistente

**Síntoma**: El botón decía "Confirmar Reserva" pero la reserva se crea en estado `pending`. Además importaba `Button` de `@chakra-ui/react` en vez del shared component.

**Solución**: Texto cambiado a "Crear Reserva", import migrado a `@/shared/components/Button`.

**Archivos:**
- `src/domains/booking/components/BookingForm.tsx`

---

## QA

- Build: ✅
- TypeScript: ✅
- Reporte completo: `qa/reports/TR-007-public-booking-flow-fixes.md`
- Todos los bugs identificados en QA fueron corregidos antes de finalizar el release.

## Restricciones

- No modificar schema (excepto migration 003 con partial unique index + RPC)
- No crear migraciones adicionales (solo la 003)
