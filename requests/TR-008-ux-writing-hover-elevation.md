# TR-008 — UX Writing & Hover Elevation on Cards

## Tipo

UI/UX Enhancement

---

## Issues cubiertos

### 1. Hover elevation en cards

**Síntoma**: Los elementos informativos del dashboard (tarjetas de servicio, profesional, horarios semanales, bloqueos, reservas, etc.) no tenían feedback visual al hacer hover. Solo `DashboardGrid` tenía el efecto.

**Solución**: Nuevo componente compartido `CardBox` que aplica efecto hover de elevación (`boxShadow: "lg"` + `translateY(-2px)` con transición). Reemplazados todos los `<Box>` contenedores de información que usaban `borderWidth + rounded + p` por `CardBox`.

**Archivos:**
- `src/shared/components/CardBox.tsx` — nuevo componente
- `src/domains/services/components/ServiceCard.tsx` — reemplazados display y edit containers
- `src/domains/professionals/components/ProfessionalCard.tsx` — reemplazados display y edit containers
- `src/domains/availability/components/WeeklyRulesList.tsx` — items y empty state
- `src/domains/availability/components/BlockedTimeList.tsx` — items y empty state
- `src/domains/booking/components/BookingCard.tsx` — card container
- `src/domains/booking/components/CalendarView.tsx` — nuevo booking form y detail panel
- `src/app/(public)/[slug]/page.tsx` — service y professional cards
- `src/app/(public)/search/page.tsx` — search result cards
- `src/app/dashboard/commerce/[slug]/exports/page.tsx` — form wrapper card

### 2. UX Writing — Panel Principal

**Síntoma**: El enlace de navegación principal decía "Panel".

**Solución**: Renombrado a "Panel Principal" en sidebar, header y navegación móvil.

**Archivos:**
- `src/app/dashboard/layout.tsx`
- `src/app/dashboard/_components/MobileNav.tsx`

### 3. UX Writing — Gestión horaria de personal

**Síntoma**: La página de disponibilidad tenía labels técnicos: "Reglas semanales", "Bloques de tiempo", "Agregar regla", "Agregar bloque de tiempo".

**Solución**: Renombrados todos los textos de la sección de disponibilidad:

| Anterior | Nuevo |
|----------|-------|
| Disponibilidad (heading) | Gestión horaria de personal + texto explicativo |
| Reglas semanales | Horarios semanales |
| Agregar regla semanal | Agregar horario semanal |
| Agregar regla (botón) | Agregar horario |
| Eliminar regla (aria-label) | Eliminar horario |
| Regla no encontrada (server) | Horario no encontrado |
| No hay reglas de disponibilidad... | No hay horarios semanales aún... |
| Bloques de tiempo (sección) | Bloqueos de agenda |
| Agregar bloque de tiempo | Agregar bloqueo de agenda |
| Agregar bloque de tiempo (botón) | Agregar bloqueo |
| Eliminar bloque de tiempo (aria-label) | Eliminar bloqueo |
| Bloque de tiempo no encontrado (server) | Bloqueo no encontrado |
| No hay bloques de tiempo aún. | No hay bloqueos de agenda aún. |
| Bloques de tiempo (DashboardGrid) | Bloqueos de agenda |
| Bloques cargados en profesionales (descripción) | Bloqueos cargados en profesionales |

**Archivos:**
- `src/app/dashboard/commerce/[slug]/availability/page.tsx`
- `src/domains/availability/components/WeeklyRulesList.tsx`
- `src/domains/availability/components/WeeklyRulesForm.tsx`
- `src/domains/availability/components/BlockedTimeList.tsx`
- `src/domains/availability/components/BlockedTimeForm.tsx`
- `src/domains/availability/actions/delete-rule.ts`
- `src/domains/availability/actions/delete-blocked-time.ts`
- `src/app/dashboard/DashboardGrid.tsx`

---

## QA

- Build: ✅
- TypeScript: ✅

## Restricciones

- No modificar schema
- No crear migraciones
