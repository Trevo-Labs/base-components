---
id: BAS-2
title: 'CLAUDE.md: bloque de tareas sin PR y con «Por subir»'
status: Done
assignee:
  - '@Agente IA'
created_date: '2026-12-09T00:35:48Z'
updated_date: '2026-12-09T03:38:25Z'
labels: []
milestone: m-0
dependencies: []
priority: low
type: chore
ordinal: 2000
story_points: 1
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
El bloque de Backlog de CLAUDE.md dice «una tarea, una rama y una PR» y no lista el estado «Por subir». Desde INF-142 se sube directo a main sin PR, e INF-213 añadió «Por subir». Sale de BAS-1.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 El bloque de tareas de CLAUDE.md dice que se sube directo a main sin PR
- [x] #2 Lista los cinco estados, con «Por subir»
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Revisado 09/12: el bloque de Backlog de CLAUDE.md ya lo cambió d646908 (INF-191) en origin/main: dice «sin PR: se sube directa a main» y lista los cinco estados con «Por subir». backlog/config.yml ya tiene «Por subir». Las otras menciones a PR (docs/project/infrastructure.md) son del CI y de Dependabot, correctas. Decidido: no hay cambio de código; solo se cierra la tarea. Puntos: 1.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
- El bloque de tareas de CLAUDE.md ya decía que se sube directo a main sin PR y listaba los cinco estados con «Por subir»: lo había hecho d646908 (INF-191).
- No hizo falta tocar código; solo se cerró la tarea, sin esperar a ningún tag de producción.
<!-- SECTION:FINAL_SUMMARY:END -->
