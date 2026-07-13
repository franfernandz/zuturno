# TR-005 — Calendar Booking Height, Hydration, Brand Color, and Dashboard UX

## Tipo

Bugfix + Feature

---

## Issues cubiertos

### 1. Booking height incorrecto en calendario

**Síntoma**: Las reservas creadas manualmente de 30 minutos ocupaban visualmente 3.5 horas en el calendario.

**Causa raíz**: En `create-booking.ts`:
- `start_datetime` se insertaba como `"2026-07-13T10:00"` (sin timezone, interpretado como UTC por Postgres)
- `end_datetime` se insertaba como `"2026-07-13T13:30:00.000Z"` (con Z)

Postgres en zona UTC almacenaba: start=10:00 UTC, end=13:30 UTC → 3.5h de diferencia.

**Solución**: Normalizar ambos timestamps a ISO string (`startDate.toISOString()`) antes del insert.

**Archivos:** `src/domains/booking/actions/create-booking.ts`

### 2. Hydration error en CalendarView

**Síntoma**: Error de hidratación por `toLocaleTimeString` sin locale fijo.

**Causa**: Node.js y el navegador usan locales distintos (AM vs a.m.), produciendo HTML distinto entre server y cliente.

**Solución**: Reemplazar los 3 usos de `toLocaleTimeString` por formateo manual en `fmtTime()`.

**Archivos:** `src/domains/booking/components/CalendarView.tsx`

### 3. Eliminación de reservas canceladas

**Síntoma**: No había forma de eliminar reservas canceladas.

**Solución**: Nueva server action `delete-booking.ts` + botón "Eliminar" en el panel de detalle del calendario solo para bookings con status `cancelled`. Verifica ownership del comercio.

**Archivos:** `src/domains/booking/actions/delete-booking.ts`, `src/domains/booking/components/CalendarView.tsx`

### 4. Email del cliente obligatorio

**Solución**: El campo de correo electrónico ahora es obligatorio (frontend `required` + validación server-side).

**Archivos:** `src/domains/booking/components/CalendarView.tsx`, `src/domains/booking/actions/create-booking.ts`

### 5. Dashboard Bento Grid

**Solución**: Panel principal con 4 cards informativas (turnos del día, turnos de la semana, descargar reporte, bloques de tiempo) con efecto hover de elevación. Redirección a cada sección.

**Archivos:** `src/app/dashboard/DashboardGrid.tsx`, `src/app/dashboard/page.tsx`

### 6. Brand color como color principal de UI

**Solución**: El `brand_color` del comercio se usa como color principal de botones primarios vía CSS variable `--brand`. Solo botones con `variant="primary"` heredan el color, los semánticos quedan intactos.

**Archivos:** `src/app/dashboard/layout.tsx`, `src/shared/components/Button.tsx`, `src/domains/booking/components/CalendarView.tsx`, `src/domains/exports/components/ExportForm.tsx`

### 7. Avatar de comercio con iniciales

**Síntoma**: No se mostraba el logo ni las iniciales del comercio en el dashboard.

**Solución**: Componente `Avatar` que muestra el logo (si existe) o un círculo de color determinista con las iniciales. Se muestra en panel principal, sidebar y header.

**Archivos:** `src/shared/components/Avatar.tsx`, `src/app/dashboard/layout.tsx`, `src/app/dashboard/page.tsx`

### 8. Hydration errors por Text/Checkbox.Label

**Síntoma**: Error de hidratación en `NotificationsForm.tsx` y `ProfessionalForm.tsx` por componentes `Text` dentro de `Checkbox.Label`.

**Causa**: Chakra v3 genera hashes de clase CSS inestables para `Text` dentro de `Checkbox.Label` entre server y client.

**Solución**: Reemplazar `<Text>` por `<Box as="p">` en NotificationsForm y `<Text as="span">` por `<Box as="span">` en ProfessionalForm dentro de Checkbox.Label.

**Archivos:** `src/domains/commerce/components/NotificationsForm.tsx`, `src/domains/professionals/components/ProfessionalForm.tsx`

---

## QA

- Build: ✅
- TypeScript: ✅

## Restricciones

- No modificar schema
- No crear migraciones
