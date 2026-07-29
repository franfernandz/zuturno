# TR-009 — Google Calendar Integration (ICS Export)

## Tipo

Feature

---

## Problema

El usuario necesita poder enviar la agenda semanal de reservas a su Google Calendar personal para tener una vista unificada de su agenda.

## Solución

Agregar un botón CTA "Exportar a Google Calendar" en la toolbar del CalendarView que genera un archivo ICS (iCalendar) con todas las reservas de la semana actual. Google Calendar puede importar archivos ICS nativamente.

### Por qué ICS en vez de OAuth

- **Zero dependencies**: no requiere Google API client library ni OAuth setup
- **Zero env vars**: no requiere `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, etc.
- **Zero migrations**: no requiere tablas para tokens OAuth
- **UX simple**: un clic descarga el archivo, el usuario lo abre y Google Calendar lo importa automáticamente
- **Funciona offline**: no depende de conectividad con Google APIs

## Archivos nuevos

1. `src/domains/booking/actions/export-weekly-ics.ts` — Server action que:
   - Recibe `commerce_id`, `start_date`, `end_date` via FormData
   - Obtiene las reservas del rango vía `getBookingsByDateRange`
   - Genera un archivo ICS con formato iCalendar RFC 5545
   - Retorna el contenido ICS como string

## Archivos modificados

2. `src/domains/booking/components/CalendarView.tsx` — Agrega:
   - Import del server action `exportWeeklyIcs`
   - Botón "Exportar a Google Calendar" en la toolbar (junto a los botones de navegación)
   - El botón usa un `<form>` con hidden inputs para `commerce_id`, `start_date`, `end_date`
   - Al submit, el action retorna el ICS content y lo descarga como archivo

## Detalle técnico

### Formato ICS

Cada booking se convierte en un `VEVENT` con:
- `SUMMARY`: `{servicio} - {cliente}`
- `DESCRIPTION`: `Profesional: {nombre}\nCliente: {nombre}\nEmail: {email}\nTeléfono: {phone}\nEstado: {status}`
- `DTSTART`/`DTEND`: en formato UTC (YYYYMMDDTHHmmssZ)
- `UID`: booking.id
- `LOCATION`: nombre del comercio
- `STATUS`: mapeado a formato iCalendar (CONFIRMED, CANCELLED, TENTATIVE)

### Trigger de descarga

El server action retorna `{ error: null, icsContent: string }`. El CalendarView recibe el estado y cuando `icsContent` no es null, dispara la descarga via:
```ts
const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
const url = URL.createObjectURL(blob);
const a = document.createElement("a");
a.href = url;
a.download = `reservas-${weekLabel}.ics`;
a.click();
```

## Restricciones

- No modificar schema
- No crear migraciones
- No agregar dependencias
- No tocar nada fuera de los archivos listados

## QA

- Build: ✅
- TypeScript: ✅
