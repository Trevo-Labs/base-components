---
id: BAS-1
title: 'docs: infrastructure.md al día (remoto en GitHub, público y con CI)'
status: Done
assignee:
  - '@Agente IA'
created_date: '2026-12-08T17:24:01Z'
updated_date: '2026-12-09T00:36:05Z'
labels: []
milestone: m-0
dependencies: []
priority: low
type: chore
ordinal: 1000
story_points: 2
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
docs/project/infrastructure.md aún dice que el remoto está pendiente (GitLab o GitHub), que no hay CI y que el catálogo iría a Hostinger. Hoy el repo está en Trevo-Labs/base-components (público), con CI y gitleaks, y Hostinger se cancela. Sale de INF-93.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 infrastructure.md dice dónde está el remoto, que es público y qué CI tiene
- [x] #2 Sin «Pendiente de confirmar» ni Hostinger desfasados
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Repaso: el repo es Trevo-Labs/base-components, PUBLIC (gh repo view); CI en .github/workflows/ci.yml (lint, tests, build, sin secretos en dist) y secrets.yml (gitleaks); Dependabot mensual; tags v1.0.0 y v1.1.
Reescrita la sección «Repositorio y despliegue» de docs/project/infrastructure.md: remoto, público, CI, Dependabot, tags; fuera «Pendiente de confirmar» y Hostinger.
Decidido: el catálogo online queda como «sitio estático» sin nombrar proveedor, porque Hostinger se cancela y no hay otro decidido para esto.
No hay más menciones desfasadas en docs/, README ni CLAUDE.md (grep de hostinger/gitlab/remoto/CI). Prettier OK. Solo docs: ni tests ni build (el CI ignora docs/**).
Visto aparte: el bloque de tareas de CLAUDE.md sigue con «una PR» y sin «Por subir» → BAS-2.

Subida directa a main (despliega.py: no despliega). Commit del doc: 06fb15e.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
- docs/project/infrastructure.md ya dice que el remoto es Trevo-Labs/base-components en GitHub, público, con CI (lint, tests, build y gitleaks) y Dependabot.
- Fuera el «Pendiente de confirmar» del remoto y la mención a Hostinger.
- En main (commit 06fb15e); es solo documentación, no despliega ni espera tag.
- Lo visto aparte va en BAS-2 (bloque de tareas de CLAUDE.md desfasado).
<!-- SECTION:FINAL_SUMMARY:END -->
