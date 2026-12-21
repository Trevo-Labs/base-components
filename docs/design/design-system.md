# Design system

Todo vive en `src/assets/css/variables.css`. Cambiar el aspecto de un proyecto entero es
tocar ese archivo, no los componentes.

## Colores

| Token                   | Valor     | Uso                                     |
| ----------------------- | --------- | --------------------------------------- |
| `--color-primary`       | `#3b5bb5` | acción principal, enlaces               |
| `--color-primary-dark`  | `#314c98` | hover del primario                      |
| `--color-primary-light` | `#e4e9f5` | lo seleccionado                         |
| `--color-primary-soft`  | `#eaeff8` | tinte suave que no es selección («hoy») |
| `--color-danger`        | `#cc4747` | destructivo, errores                    |
| `--color-success`       | `#37936a` | confirmaciones                          |
| `--color-warning`       | `#cc8a2f` | avisos                                  |
| `--color-info`          | `#3792a3` | informativo                             |

Cada semántico tiene tres pesos: `--color-*-light` para fondos, el tono medio para iconos,
bordes y rellenos, y `--color-*-strong` para **texto** sobre el `-light` (el medio no pasa AA).

**Neutros. Gris es marco, blanco es contenido.** La página y lo que se toca o se lee como dato
(inputs, filas, tarjetas, menús) van en blanco; las cajas, en gris muy claro.

| Token                                                             | Papel                                                 |
| ----------------------------------------------------------------- | ----------------------------------------------------- |
| `--color-bg`, `--color-surface`                                   | blanco: la página y los controles                     |
| `--color-panel`                                                   | la caja: BaseBox, tarjetas de cifra, modal, filtros   |
| `--color-surface-0`                                               | estructura suave: pie de tabla                        |
| `--color-surface-1`                                               | estructura: cabecera de caja, de tabla, toolbar       |
| `--color-surface-2`                                               | hundido: pista del segmentado, input deshabilitado    |
| `--color-surface-3`                                               | marcado: contadores sobre gris, relleno del esqueleto |
| `--color-hover`, `--color-hover-strong`                           | hover de lo grande / de botones de icono y sobre gris |
| `--color-border`, `--color-border-strong`, `--color-border-focus` | bordes                                                |
| `--color-text`, `--color-text-muted`, `--color-text-disabled`     | texto (el apagado da 4,7:1 sobre toda la escala)      |
| `--color-overlay`                                                 | velo bajo modal y panel de filtros                    |

**Acentos** no semánticos (`indigo`, `blue`, `violet`, `teal`), para dar color sin que se lea
como un estado (iconos de tarjeta, badges de acento). Mismos tres pesos: `-light` de fondo, el
medio decorativo **sin texto encima**, y `-strong` para el texto.

**Paleta categórica** para gráficos: `--color-cat-1` … `--color-cat-8` más `--color-cat-otros`.
Renómbralas en cada proyecto según sus categorías reales.

## Espaciado

Escala de 4 px: `--space-1` (4px) · `--space-2` (8) · `--space-3` (12) · `--space-4` (16) ·
`--space-5` (20) · `--space-6` (24) · `--space-8` (32) · `--space-10` (40) · `--space-12` (48).

Entre cajas, solo dos ritmos: `--gap-section` (24px) entre secciones de una página y en los
grids de columnas, y `--gap-cards` (16px) entre las tarjetas de una rejilla (`.stat-grid`).

`--size-touch` (44px): área táctil mínima de los controles pequeños.

## Bordes

Casi cuadrados a propósito: `--radius-sm` (0, pegado a algo) · `--radius` (2px, controles) ·
`--radius-md` (3px, cajas) · `--radius-lg` (4px, modales y paneles) · `--radius-full` (pill).

## Sombras

Teñidas con el azul del texto, no con negro: `--shadow-sm` (cajas en reposo) · `--shadow` ·
`--shadow-hover` (lo clicable al pasar por encima) · `--shadow-md` (popovers) ·
`--shadow-lg` (modales y menús).

## Tipografía

- `--font-sans`: Inter Variable
- `--font-mono`: JetBrains Mono Variable
- Tamaños: `--text-2xs` (10px, solo badges) · `--text-xs` (12) · `--text-sm` (14) ·
  `--text-base` (16) · `--text-lg` (18) · `--text-xl` (20) · `--text-2xl` (24) · `--text-3xl` (30)

## Z-index

Capas semánticas, de menor a mayor. **Nunca uses un número suelto**: elige la capa.

| Token                    | Para                                            |
| ------------------------ | ----------------------------------------------- |
| `--z-base`, `--z-raised` | dentro de un componente, sin salir de su capa   |
| `--z-sticky`             | header, sidebar                                 |
| `--z-aside`              | panel de filtros                                |
| `--z-overlay`            | modales y sus fondos                            |
| `--z-popover`            | paneles flotantes teleportados (select, fechas) |
| `--z-menu`               | menú del dropdown                               |
| `--z-toast`              | notificaciones — siempre lo más alto            |

## Transiciones

Dos duraciones y un easing: `--transition` (150 ms) para lo que responde al cursor (fondo,
color, borde, sombra) y `--transition-slow` (220 ms con `--ease-out`) para lo que aparece o se
mueve (paneles, menús). Las animaciones compartidas (`fade-in`, `rise-in`, `spin`) están en
`utilities.css`, y `main.css` las apaga con `prefers-reduced-motion`.

## Breakpoints

Tres cortes y ninguno más: `--bp-sm` (560px), `--bp-md` (860px) y `--bp-lg` (1200px). En las
media y container queries van como número literal y con sintaxis de rango «menor que»:
`@media (width < 860px)`.

## Layout

`--sidebar-width` (240px), `--sidebar-width-collapsed` (64px), `--header-height` (56px).
Están aquí porque casi todos los proyectos acaban con un layout de sidebar + header, aunque el
layout en sí no forma parte de esta plantilla.
