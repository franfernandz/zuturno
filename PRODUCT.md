# Zuturno — Plataforma de gestión de turnos

## Visión

Plataforma SaaS que permite a pequeños comercios (peluquerías, barberías, centros de estética, clínicas, etc.) gestionar sus reservas online: los comercios administran servicios, profesionales, disponibilidad y turnos desde un dashboard; los clientes reservan desde una página pública sin necesidad de registrarse.

## Usuarios

- **Owner** (dueño del comercio): se registra, crea su comercio, configura servicios/profesionales/disponibilidad, gestiona reservas, exporta datos.
- **Cliente** (visitante): busca comercios, ve servicios y profesionales, reserva un turno, recibe confirmación por correo.

## Features por rol

### Owner (dashboard autenticado)

| Feature | Descripción |
|---------|-------------|
| Auth | Registro, login, recuperación de contraseña |
| Comercio | Crear, editar perfil, contacto, ubicación, branding, preferencias de notificación |
| Servicios | CRUD: nombre, duración, precio, buffers, activar/desactivar |
| Profesionales | CRUD: nombre, email, teléfono, categoría, servicios asignados, activar/desactivar |
| Disponibilidad | Reglas semanales (día, hora inicio/fin) + bloques de tiempo específicos |
| Calendario | Vista semanal de reservas con colores por estado, crear/confirmar/iniciar/completar/cancelar |
| Reservas | Lista por pestañas de estado (pendientes, confirmadas, en curso, completadas, canceladas) |
| Exportaciones | Descarga de reservas en XLSX con filtros por fecha, estado, profesional, servicio |
| Notificaciones | Emails automáticos al cliente al crear y cancelar una reserva |

### Cliente (público, sin autenticación)

| Feature | Descripción |
|---------|-------------|
| Landing | Página principal con llamados a la acción |
| Búsqueda | Buscar comercios por nombre o ubicación |
| Página pública | Ver información del comercio, servicios activos y profesionales activos |
| Reserva | Seleccionar servicio, profesional, fecha/hora, ingresar datos y confirmar |
| Confirmación | Ver detalle de la reserva creada |
| Emails | Recibir confirmación y cancelación por correo |

## Estados de una reserva (máquina de estados)

```
pending → confirmed → in_progress → completed
  ↓           ↓            ↓
cancelled   cancelled    cancelled
```

## Reglas de negocio

- Solo servicios y profesionales activos son visibles al público y aceptados en reservas
- No se permiten reservas superpuestas para un mismo profesional
- Los clientes se deduplican por teléfono dentro de un comercio
- Las reservas deben ser en el futuro (tolerancia de 1 minuto)
- Las notificaciones son fire-and-forget con idempotencia (UNIQUE booking_id + type)

## Stack técnico

- **Frontend**: Next.js 16 (App Router, Turbopack), React 19, Chakra UI v3, Emotion
- **Backend**: Server Actions, Supabase (Auth + PostgreSQL)
- **Export**: ExcelJS
- **Lenguaje**: TypeScript strict

## Arquitectura

Domain-first: cada módulo de negocio vive en `src/domains/<name>/` con types, actions, lib, components. Las capas de infraestructura están en `src/infra/`. Los componentes compartidos en `src/shared/`.
