---
id: BAS-3
title: 'BaseComponents: al día con los componentes base de GestiTec Admin'
status: Done
assignee:
  - '@Agente IA'
created_date: '2026-12-21T09:06:19Z'
updated_date: '2026-12-21T09:32:16Z'
labels: []
milestone: m-2
dependencies: []
priority: medium
type: enhancement
ordinal: 3000
story_points: 8
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Admin ha ido mejorando sus componentes base (accesibilidad, data-grid, select, date-picker…) y tiene otros nuevos. Este repo es la plantilla de la que salen los proyectos nuevos: tiene que llevar lo último de Admin, sin lo que es solo de GestiTec.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Los componentes que ya estaban traen los cambios de Admin
- [x] #2 Los componentes genéricos nuevos de Admin están, con su story y sus tests
- [x] #3 Nada propio de GestiTec (averías, entidades, textos del producto) entra en la plantilla
- [x] #4 Tipos, tests y build en verde
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Rama local tarea/bas-3. Base común hecha: variables.css con los tokens de Admin (escala de grises panel/surface-0..3, hover, -strong, acentos, overlay, bp, size-touch, gap-section/cards, sombras, transition-slow, z-base/raised) conservando la paleta categórica; fuera los tokens propios de la app de Admin (header oscuro, z-banner, z-bloqueo, series). reset.css de Admin. utilities.css: sr-only, stat-grid, scroll-strip (la tira-deslizable de Admin, en inglés), fade-in/rise-in. Composables: useNotify con action, use-scroll-strip.ts (useTiraDeslizable) y use-background-lock.ts (useBloquearFondo).
Decidido: vue-i18n no entra en la plantilla; los textos de Admin se traen en castellano (de es.json) y, donde aporta, como prop con valor por defecto.

Hecho en 4 tandas en paralelo (datos, formularios, superficies, nuevos).
Actualizados con lo de Admin: base-data-grid (anchos medidos, columnas visibles con storage por gridId, tarjetas en móvil, esqueleto, selección por página; se queda la paginación de la plantilla), aside-filters, cell-link, base-input (ojo de contraseña, afijos en flex), base-field (base-field.ts, to → LabelLink), base-select (buscador, creatable, opciones deshabilitadas; se quedan INF-941/942), base-date-picker (fecha escrita, rango, presets, flechas, salto de año; date-utils.ts), internal/date-picker-*, base-dropdown (+ base-dropdown-item, menu.ts), base-switch (size), base-modal (onTop, mandatory con useBackgroundLock, focus-trap.ts; se queda INF-941), base-confirm-modal, base-notify (acción), base-alert, base-badge (acentos, dot, BadgeVariant), base-box (subtitle, icon+tone, size, #actions), base-button, base-empty-state, copyable-text, base-page-header (h1, description, breadcrumbs), base-tabs (scroll-strip, count, tone, disabled), kanban-board (fusión: se queda drag & drop y stats de la plantilla, entra la tira de móvil). base-checkbox sin cambios reales. use-floating-panel: mide en 0,0 e ignora scroll interno.
Nuevos: base-action-card, base-auth-card, base-collapse, base-color-picker (+ internal/color-spectrum), base-disclosure, base-file-drop, base-filter-button, base-form-section, base-key-value, base-link-list, base-radio-group, base-search-input, base-section-title, base-segmented, base-signature-pad, base-skeleton, base-stat-card, base-steps, label-link.
Decidido fuera: averias-de, entity-*, internal/adjuntos-lista (solo lo usan entity-*, depende de services/adjuntos), periodicidad-select, ios-icono-banner, pwa-update-modal (la plantilla tiene pwa-update-banner; el obligatorio se compone con BaseModal mandatory) y base-estado-selector (flujo de estados con modales solo de citas y averías; la elección simple la cubren BaseSegmented y BaseRadioGroup). Apuntado en docs/project/decisions.md.
Verificación final, una vez: npm run build verde; npm test 54 ficheros, 559 tests verdes; prettier ok.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
- La plantilla trae ya los tokens de GestiTec Admin (grises, tonos -strong, acentos, breakpoints) y las mejoras de sus componentes: data grid, select, date-picker, modal, tabs, kanban y el resto.
- 19 componentes genéricos nuevos (tarjetas, pasos, esqueleto, segmentado, firma, color…), cada uno con su story y sus tests; sin vue-i18n, textos en castellano y como props.
- Fuera lo de GestiTec (averías, entity-*, adjuntos, periodicidad, modal de versión, aviso de iOS, selector de estados), con el motivo en decisions.md.
- Build y 559 tests en verde; subido a main (la plantilla no despliega).
<!-- SECTION:FINAL_SUMMARY:END -->
