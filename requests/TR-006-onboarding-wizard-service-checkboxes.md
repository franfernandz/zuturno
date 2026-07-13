# TR-006 — Onboarding Wizard + Professional Service Checkboxes Fix

## Tipo

Feature + Bugfix

---

## Issues cubiertos

### 1. Onboarding wizard con progreso continuo

**Síntoma**: La creación de un comercio terminaba en una página de configuración sin guía. Servicios y profesionales se dejaban para otro momento, rompiendo la continuidad del onboarding.

**Solución**: Nuevo wizard de 3 pasos en `/dashboard/commerce/new`:

1. **Paso 1 (Comercio)**: Crear el comercio con nombre
2. **Paso 2 (Servicios)**: Crear al menos 1 servicio
3. **Paso 3 (Profesionales)**: Crear al menos 1 profesional asignado a servicios existentes

Cada paso tiene una **progress bar** horizontal (3 segmentos con color brand para pasos completados/activo, gris para pendientes) y labels debajo ("Comercio" → "Servicios" → "Profesionales"). El botón "Continuar" se deshabilita hasta cumplir el mínimo requerido. Los pasos tienen botón "Volver" para corregir.

**Archivos:**
- `src/domains/onboarding/components/OnboardingWizard.tsx` — nuevo componente wizard
- `src/domains/onboarding/actions/create-commerce-wizard.ts` — server action que retorna id+slug en vez de redirect
- `src/domains/onboarding/actions/get-commerce-services.ts` — server action para obtener servicios en paso 3
- `src/app/dashboard/commerce/new/page.tsx` — ahora renderiza `OnboardingWizard`

### 2. Checkboxes de servicios en ProfessionalForm

**Síntoma**: Al crear o editar un profesional, los checkboxes de asignación de servicios solo permitían seleccionar el primer servicio. No se podía elegir otro ni seleccionar múltiples.

**Causa raíz**: Chakra v3's `Checkbox.HiddenInput` (basado en Ark UI) no genera un `<input type="checkbox">` nativo con el atributo `name="service_ids"`. En su lugar, cada checkbox usa el sistema de estado interno de Ark UI, que no produce inputs con el mismo `name` para múltiples opciones. `formData.getAll("service_ids")` solo recibía un valor.

**Solución**: Reemplazar `<Checkbox.Root>` + `<Checkbox.HiddenInput>` + `<Checkbox.Control>` por `<input type="checkbox" name="service_ids" value="...">` nativo HTML. Esto permite selección múltiple con el comportamiento estándar del navegador.

**Archivos:**
- `src/domains/professionals/components/ProfessionalForm.tsx` — checkboxes nativos en vez de Chakra Checkbox

### 3. Prop disabled en Button compartido

**Solución**: Se agregó `disabled?: boolean` a `ButtonProps` para permitir botones visualmente deshabilitados sin usar `loading`.

**Archivos:**
- `src/shared/components/Button.tsx` — nueva prop `disabled`

---

## QA

- Build: ✅
- TypeScript: ✅

## Restricciones

- No modificar schema
- No crear migraciones
