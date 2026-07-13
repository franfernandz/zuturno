# Release Notes — v1.0.0

## Novedades de esta versión

Primera versión de Zuturno, una plataforma que permite a pequeños comercios gestionar sus turnos online de forma simple y profesional.

Los comercios pueden:
- Crear su perfil público con servicios, profesionales y horarios
- Recibir reservas de clientes sin que éstos necesiten registrarse
- Gestionar el estado de cada reserva desde un calendario visual
- Recibir notificaciones por email ante cada reserva o cancelación
- Exportar sus datos a Excel para análisis

## Qué mejora para vos

Si tenés un comercio (peluquería, barbería, centro de estética, consultorio, etc.):
- **Eliminás las llamadas telefónicas** para coordinar turnos
- **Reducís los turnos perdidos** con confirmación automática
- **Tenés visibilidad** de tu agenda en tiempo real
- **Entendés tu demanda** con exportación de datos
- **Proyectás una imagen profesional** con página pública de reservas

## Cómo aprovecharlo

1. Registrate en `/signup`
2. Creá tu comercio desde el dashboard
3. Configurá servicios, profesionales y disponibilidad
4. Compartí el link público (`/{slug}`) con tus clientes
5. Gestioná las reservas desde el calendario

## Problemas corregidos

Esta versión incluye correcciones de estabilidad y seguridad identificadas durante la auditoría QA:
- Validación de datos faltante en formularios de creación
- Verificación de dueño en todas las acciones de escritura
- Protección contra HTML injection en emails
- Prevención de doble envío de notificaciones
- Manejo de errores en parsing de fechas y coordenadas
- Limpieza de código muerto

## Próximas funcionalidades

- Recordatorios automáticos a clientes (vía email/SMS)
- Panel de estadísticas y métricas
- Múltiples sucursales para un mismo comercio
- Integración con pasarela de pago
- App móvil para profesionales
- Personalización de página pública
- Roles de usuario (admin, profesional, recepcionista)
