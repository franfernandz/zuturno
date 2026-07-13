# Slice 12 — Hardening

## Objetivo

Preparar ZuTurno para producción validando estabilidad, seguridad, performance y consistencia funcional.

Este slice NO agrega funcionalidades.

Su único objetivo es asegurar que el producto puede ser publicado.

---

# Alcance

Este slice comprende únicamente tareas de validación, corrección y auditoría.

No deben desarrollarse nuevas features.

No deben modificarse flujos de negocio.

No deben realizarse refactors innecesarios.

Solo pueden corregirse problemas detectados durante las auditorías.

---

# Entregables

## QA funcional completo

Validar todos los flujos existentes.

- Landing
- Login
- Registro
- Recuperación de contraseña
- Onboarding
- Servicios
- Profesionales
- Disponibilidad
- Reserva pública
- Calendario
- Alta manual
- Cancelación
- Emails
- Exportación XLS

---

## QA Mobile

Verificar responsive en:

- iPhone SE
- iPhone 15
- Android pequeño
- Android grande
- Tablet

Validar:

- navegación
- formularios
- modales
- calendarios
- tablas
- overflow
- botones
- touch targets

---

## QA Seguridad

Auditar:

- rutas protegidas
- middleware
- permisos
- acceso a comercios ajenos
- lectura cruzada de datos
- validaciones servidor
- validaciones cliente
- sanitización de inputs
- manejo de errores

Validar políticas RLS.

Confirmar que ningún usuario puede acceder a datos de otro comercio.

---

## QA Performance

Revisar:

- consultas Supabase
- selects innecesarios
- renders repetidos
- componentes pesados
- imágenes
- bundle
- lazy loading
- loading states

Detectar posibles cuellos de botella.

---

## Auditoría de Base de Datos

Validar:

- schema vs código
- tipos
- constraints
- foreign keys
- índices
- defaults
- enums
- migraciones

No debe existir ninguna referencia a columnas inexistentes.

No debe existir código muerto relacionado con tablas eliminadas.

---

## Auditoría de Código

Buscar:

- archivos sin uso
- componentes duplicados
- hooks duplicados
- utilidades duplicadas
- imports muertos
- TODO
- FIXME
- console.log
- comentarios temporales

Eliminar todo código experimental.

---

## Auditoría UX

Verificar consistencia de:

- spacing
- tipografía
- colores
- estados
- loaders
- skeletons
- empty states
- mensajes
- validaciones

Toda la aplicación debe sentirse como un único producto.

---

## Auditoría de Accesibilidad

Revisar:

- labels
- focus
- navegación teclado
- contraste
- aria
- lectores de pantalla

---

## Auditoría de Producción

Confirmar:

- variables de entorno
- configuración Supabase
- configuración Vercel
- redirects
- middleware
- headers
- metadata
- favicon
- robots
- sitemap

---

# Restricciones

Durante este slice está prohibido:

- agregar features
- cambiar arquitectura
- cambiar stack
- cambiar diseño sin justificación
- incorporar nuevas dependencias

Toda modificación debe responder a un hallazgo concreto.

---

# Resultado esperado

Al finalizar este slice:

- todos los slices anteriores deben aprobar QA
- no deben existir errores críticos
- no deben existir errores bloqueantes
- todas las rutas deben funcionar
- todos los flujos deben completarse
- el proyecto debe estar listo para producción

---

# Definition of Done

✓ QA funcional aprobado

✓ QA Mobile aprobado

✓ QA Seguridad aprobado

✓ QA Performance aprobado

✓ Auditoría de Base de Datos aprobada

✓ Auditoría de Código aprobada

✓ Auditoría UX aprobada

✓ Auditoría de Accesibilidad aprobada

✓ Auditoría de Producción aprobada

El producto queda marcado como:

RELEASE CANDIDATE 1.0