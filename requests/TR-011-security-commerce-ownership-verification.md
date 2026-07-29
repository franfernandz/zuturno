# TR-011 — Security Fix: Commerce Ownership Verification on Public Actions

## Tipo

Bugfix (High) — Security

---

## Problema

Las server actions públicas `publicConfirmBooking` y `publicCancelBooking` no verificaban que la reserva perteneciera al comercio indicado en la URL. Cualquier persona con el UUID de una reserva podía cancelarla o confirmarla haciendo un POST directo al endpoint de la action, independientemente del comercio.

### Causa raíz

Las actions solo recibían `booking_id` del FormData y no validaban la relación `booking.commerce_id ↔ commerce`. La página de display (`[slug]/book/[id]/page.tsx`) sí verificaba `booking.commerce_id !== commerce.id → notFound()`, pero las actions server no ejecutaban esta verificación.

### Riesgo

Aunque los UUIDs son no-adivinables, la verificación de ownership es defense-in-depth. Un atacante con acceso al UUID (network tab, leak, URL compartida) podía ejecutar la action directamente.

## Solución

Agregar `commerce_id` como campo oculto en los formularios y verificarlo server-side antes de proceder:

1. **`BookingConfirmation.tsx`**: Agregar `<input type="hidden" name="commerce_id" value={booking.commerce_id} />` en ambos formularios (confirmar y cancelar)
2. **`public-cancel-booking.ts`**: Leer `commerce_id` del FormData, verificar `booking.commerce_id !== commerceId` → retornar error genérico
3. **`public-confirm-booking.ts`**: Misma lógica

El error retornado es genérico ("Reserva no encontrada") para no revelar si la reserva existe pero pertenece a otro comercio.

## Archivos modificados

1. `src/domains/booking/components/BookingConfirmation.tsx` — Hidden inputs `commerce_id` en ambos formularios
2. `src/domains/booking/actions/public-cancel-booking.ts` — Verificación de ownership
3. `src/domains/booking/actions/public-confirm-booking.ts` — Verificación de ownership

## Restricciones

- No modificar schema
- No crear migraciones
- No agregar dependencias

## QA

- Build: ✅
- TypeScript: ✅
- La verificación se ejecuta ANTES de cualquier cambio de estado
- El error es idéntico al de "booking no encontrado" (no leak de información)
