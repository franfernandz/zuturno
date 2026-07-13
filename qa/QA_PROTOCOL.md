1. Functional QA

Valida:

¿Hace lo que el slice prometía hacer?

Ejemplo:

Slice 02 — Auth

Checklist:

[ ] Signup crea usuario
[ ] Login crea sesión
[ ] Logout destruye sesión
[ ] Password recovery dispara email
[ ] Route guards funcionan
[ ] Middleware protege dashboard
[ ] Middleware deja pasar rutas públicas

Acá no importa cómo.
Importa que funcione.

2. Architecture QA

Valida:

¿Respeta la arquitectura?

Ejemplo:

[ ] auth no invade booking
[ ] booking no calcula availability
[ ] availability es su propio módulo
[ ] no hay lógica en components
[ ] no hay queries dispersas
[ ] services usan boundaries correctos

Esto es crítico.

Porque evita barro futuro.

3. Business Rules QA

Valida:

¿Respeta PRODUCT.md y BUSINESS_RULES.md?

Ejemplo:

Slice Booking:

[ ] no permite overlap
[ ] respeta buffers
[ ] customer dedup por phone
[ ] cancelled libera slot
[ ] completed cierra lifecycle

Acá se valida lógica de producto.

No técnica.

4. Edge Cases QA

Valida escenarios feos.

Ejemplo Auth:

[ ] login con password inválida
[ ] signup con mail existente
[ ] recovery con mail inexistente
[ ] sesión expirada
[ ] refresh token inválido

Ejemplo Booking:

[ ] doble click reserva
[ ] dos usuarios reservando mismo slot
[ ] slot bloqueado mientras reservan
[ ] servicio inactivo
[ ] profesional inactivo

Esto encuentra bugs reales.

Estructura del report

Cada slice genera:

Ruta:

qa/reports/slice-XX-report.md

Formato:

# Slice QA Report

Slice:
02 - Auth

Status:
PASS / FAIL

---

## Functional QA

PASS:
- Signup works
- Login works
- Logout works

FAIL:
- Recovery email not sending

---

## Architecture QA

PASS:
- Domain boundaries respected

FAIL:
- Session logic duplicated in components

---

## Business Rules QA

PASS:
- Protected routes working

---

## Edge Cases QA

PASS:
- Invalid login handled

FAIL:
- Expired token redirect loop

---

## Required Fixes

1. Fix recovery flow
2. Centralize session logic

---

## Approval

BLOCKED / APPROVED

Y la regla dura:

si falla:
NO NEXT SLICE

Se corrige.

Se vuelve a auditar.

Recién ahí:

APPROVED