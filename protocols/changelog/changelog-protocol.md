# Changelog Protocol

## Objetivo

Documentar automáticamente la evolución del producto a partir de los Requests aprobados.

No inventar cambios.

No inferir funcionalidades.

No incluir trabajo en progreso.

Toda entrada del changelog debe poder trazarse hasta un Request específico.

## Reglas

Por ejemplo:

Si solamente existen fixes

↓

Incrementar PATCH

---------------------

Si existen nuevas funcionalidades compatibles

↓

Incrementar MINOR

---------------------

Si existen cambios incompatibles

↓

Incrementar MAJOR

## Formato
# v1.2.0

Fecha

Resumen

Added

Changed

Fixed

Removed

Known Issues

## Restricciones

No inventar funcionalidades.

No agrupar Requests distintos.

No resumir eliminando información relevante.

No modificar versiones anteriores.

No editar changelogs históricos.

No alterar Requests publicados.

## Release Notes

Crear un archivo releasenotes.md con:

Novedades de esta versión

Qué mejora para vos

Cómo aprovecharlo

Problemas corregidos

Próximas funcionalidades