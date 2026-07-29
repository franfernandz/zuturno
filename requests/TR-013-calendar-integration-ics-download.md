# TR-013 — Calendar Integration: Add Booking to System Calendar

## Tipo

Feature

---

## Problema

Tras confirmar una reserva, el cliente no tenía forma de agregarla a su calendario personal (Google Calendar, Apple Calendar, Outlook). Debía copiar manualmente los datos de la reserva.

## Solución

Agregar un diálogo modal que aparece automáticamente después de confirmar la reserva, preguntando si desea agregar el evento al calendario del sistema.

### Flujo

1. El cliente confirma la reserva (status `pending` → `confirmed`)
2. Inmediatamente se abre un `Dialog` de Chakra UI: "¿Deseas agregar esta reserva a tu calendario?"
3. Opciones:
   - **"Agregar al calendario"** → Descarga un archivo `.ics` que el sistema operativo abre automáticamente en el calendario predeterminado (Apple Calendar, Google Calendar, Outlook, etc.)
   - **"Ahora no"** → Cierra el diálogo sin acción

### Contenido del archivo ICS

| Campo ICS | Origen |
|-----------|--------|
| `SUMMARY` | Nombre del servicio + profesional |
| `DTSTART` / `DTEND` | `booking.start_datetime` / `booking.end_datetime` (UTC) |
| `DESCRIPTION` | Servicio, profesional, cliente, email, teléfono |
| `LOCATION` | Nombre del comercio |
| `ATTENDEE` | Email del cliente (si existe) |
| `UID` | `booking.id@zuturno` |

## Archivos nuevos

1. `src/shared/lib/ics.ts` — Utilidad para generar ICS y descargar archivos:
   - `generateSingleBookingIcs()`: genera string ICS para una reserva
   - `downloadIcs()`: crea Blob + object URL + click programático para descargar

## Archivos modificados

2. `src/domains/booking/components/BookingConfirmation.tsx` — Agregado:
   - Estado `showCalendarPrompt` que se activa tras confirmación exitosa
   - `handleAddToCalendar()`: genera ICS y lo descarga
   - `Dialog.Root` de Chakra UI con título, cuerpo y footer con botones
3. `src/app/(public)/[slug]/book/confirm/[id]/page.tsx` — Pasa `commerceName` al componente

## Detalle técnico

### Trigger del diálogo

El diálogo se abre dentro del `useActionState` de `publicConfirmBooking`:

```tsx
const [confirmState, confirmAction, confirmPending] = useActionState(
  async (prev, fd) => {
    const result = await publicConfirmBooking(prev, fd);
    if (!result.error) {
      setShowCalendarPrompt(true); // ← abre diálogo
      router.refresh();            // ← refresca estado visual
    }
    return result;
  },
  { error: null },
);
```

### Formato ICS

El archivo se genera en el cliente siguiendo RFC 5545:

```
BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Zuturno//ES
BEGIN:VEVENT
UID:{bookingId}@zuturno
DTSTART:20260727T140000Z
DTEND:20260727T153000Z
SUMMARY:Corte de Cabello - Juan Pérez
DESCRIPTION:Servicio: Corte de Cabello\nProfesional: Juan Pérez\n...
LOCATION:Barbería Prueba
ATTENDEE;CN=cliente@email.com:mailto:cliente@email.com
END:VEVENT
END:VCALENDAR
```

### Descarga

Se usa un Blob con type `text/calendar` y un anchor invisible clickeado programáticamente. No requiere dependencias externas.

## Restricciones

- No modificar schema
- No crear migraciones
- No agregar dependencias

## QA

- Build: ✅
- TypeScript: ✅
- El diálogo solo aparece después de confirmar exitosamente
- El ICS se descarga con nombre `reserva-{nombre-servicio}.ics`
- Compatible con Google Calendar, Apple Calendar, Outlook
