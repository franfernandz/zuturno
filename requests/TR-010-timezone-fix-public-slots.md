# TR-010 — Timezone Fix: Public Booking Slot Computation

## Tipo

Bugfix (High)

---

## Problema

Los horarios disponibles en el widget público de reserva (`PublicBookingWidget`) se mostraban en un UTC incorrecto. La función `combineDateTimeOffset` en `get-available-slots.ts` **restaba** el offset de timezone del cliente cuando debería **sumarlo** para convertir hora local → UTC.

### Impacto

Para un comercio en UTC-3 (Buenos Aires) con regla de disponibilidad 09:00–18:00:
- **Antes del fix**: los slots se almacenaban como `06:00 UTC` en vez de `12:00 UTC`
- El cliente los mostraba como `03:00 a.m.` en vez de `09:00 a.m.` (doble desplazamiento)
- La reserva se creaba con la hora incorrecta en la DB
- El filtro `now` comparaba tiempo UTC real contra valores desplazados
- Las queries de bookings existentes para el día también usaban rangos incorrectos

### Causa raíz

```ts
// ANTES (incorrecto)
return new Date(Date.UTC(year, month, day, hours, minutes) - offsetMinutes * 60000);
// offsetMinutes = 180 (UTC-3, getTimezoneOffset() retorna +180)
// Resultado: Date.UTC(09:00) - 3h = 06:00 UTC ← WRONG

// DESPUÉS (correcto)
return new Date(Date.UTC(year, month, day, hours, minutes) + offsetMinutes * 60000);
// Resultado: Date.UTC(09:00) + 3h = 12:00 UTC ← CORRECTO (09:00 local = 12:00 UTC)
```

## Solución

Reescribir la lógica de computation de slots para trabajar enteramente en UTC verdadero:

1. **`combineDateTimeOffset` → `localTimeToUTC`**: Cambiar `-` por `+` en el cálculo del offset
2. **Eliminar `toLocalDate`**: Los blocked times ya están en UTC en la DB, no necesitan conversión
3. **Días de boundary**: Calcular `dayStartUTC` y `dayEndUTC` usando `localTimeToUTC` para que el filtro de blocked times coincida con el día local del cliente
4. **Filtro `now`**: Ahora compara UTC verdadero contra UTC verdadero (correcto)
5. **Bookings query**: Los rangos `gte/lte` ahora usan UTC verdadero

## Archivos modificados

1. `src/domains/booking/actions/get-available-slots.ts` — Reescritura completa:
   - Nueva función `localTimeToUTC()` con `+` offset
   - Eliminada `toLocalDate()`
   - Eliminada `computeWindowsOffset()` → renombrada a `computeWindows()`
   - Blocked times ahora se comparan directamente en UTC (sin conversión)
   - Day boundaries calculados con `localTimeToUTC`

## Verificación

```ts
// Test para UTC-3 (offset = 180)
const offset = 180;
const slot = localTimeToUTC(2025, 6, 1, "09:00", offset);
// slot.toISOString() → "2025-07-01T12:00:00.000Z" ✓ (09:00 local = 12:00 UTC)
// slot en UTC-3 browser → getHours() = 9 ✓
```

## Restricciones

- No modificar schema
- No crear migraciones
- No agregar dependencias

## QA

- Build: ✅
- TypeScript: ✅
- Verificación manual de offset correcto para UTC-3
