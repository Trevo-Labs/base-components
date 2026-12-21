# BaseComponents

Repositorio maestro de componentes base. **No es una librería npm ni un paquete compartido**:
al empezar un proyecto nuevo se copia este repo (o la parte que haga falta) y a partir de ahí
cada proyecto evoluciona por su cuenta. No hay versionado entre proyectos.

Stack: Vue 3 · TypeScript · Vite 7 · CSS con nesting · Histoire.

## Arrancar

```bash
npm install
npm run story:dev   # catálogo de componentes (Histoire) → http://localhost:6006
npm run dev         # app de ejemplo
npm test            # tests (Vitest + Testing Library)
npm run build       # type-check + build
```

## Estructura

```
src/
├─ app/                     shell de la app de ejemplo
├─ assets/css/              variables (tokens), reset, utilidades, main
├─ components/base/         los componentes — uno por carpeta, en kebab-case
│  ├─ base-button/
│  │  ├─ base-button.vue
│  │  ├─ base-button.css
│  │  ├─ base-button.spec.ts
│  │  └─ base-button.story.vue
│  └─ internal/             piezas internas de otros componentes (no se usan sueltas)
├─ composables/             useNotify, useConfirm, useClarity, useScrollStrip, …
├─ router/                  router mínimo (RouterLink lo necesitan CellLink y BasePageHeader)
└─ views/home-view/         vista de arranque, se borra al empezar un proyecto
```

Convenciones:

- **Todo en kebab-case**: carpeta, `.vue`, `.css`, `.spec.ts` y `.story.vue` comparten nombre.
- **El CSS va en un `.css` al lado**, importado desde el `<script setup>`. Nada de `<style scoped>`.
- **Los tokens mandan**: colores, espaciado, radios, sombras y z-index salen de `variables.css`.
  Nunca valores sueltos, y menos aún `z-index` numéricos.

## Componentes

| Componente           | Para qué                                                                                |
| -------------------- | --------------------------------------------------------------------------------------- |
| `base-action-card`   | Tarjeta de acción: icono, título, texto y botones                                       |
| `base-alert`         | Aviso en línea (success / warning / error / info)                                       |
| `base-auth-card`     | Caja centrada para login, registro y recuperar contraseña                               |
| `base-badge`         | Etiqueta de estado, de acento o con punto                                               |
| `base-box`           | Caja con cabecera, subtítulo, icono y acciones opcionales                               |
| `base-button`        | Botón con variantes, tamaños y estado de carga                                          |
| `base-checkbox`      | Checkbox con soporte de estado indeterminado                                            |
| `base-collapse`      | Plegado con la altura animada                                                           |
| `base-color-picker`  | Paleta de colores con selector libre                                                    |
| `base-confirm-modal` | Modal de confirmación global (va con `useConfirm`)                                      |
| `base-data-grid`     | Tabla con orden, búsqueda, filtros, columnas, selección, paginación y tarjetas en móvil |
| `base-date-picker`   | Fecha, fecha-hora y rango, con rangos rápidos y fecha escrita                           |
| `base-disclosure`    | Botón «ver más» que abre y cierra un bloque                                             |
| `base-dropdown`      | Menú flotante de acciones (con `base-dropdown-item`)                                    |
| `base-empty-state`   | Estado vacío                                                                            |
| `base-field`         | Envoltorio de campo: label, hint y error                                                |
| `base-file-drop`     | Zona para soltar o elegir archivos                                                      |
| `base-filter-button` | Botón de filtros con el número de filtros activos                                       |
| `base-form-section`  | Sección numerada de un formulario largo                                                 |
| `base-input`         | Input, textarea, afijos y contraseña con ojo                                            |
| `base-key-value`     | Lista de datos etiqueta-valor en columnas                                               |
| `base-link-list`     | Lista de enlaces con detalle y badge                                                    |
| `base-modal`         | Modal con cabecera, cuerpo y pie; también obligatorio                                   |
| `base-notify`        | Pila de notificaciones global (va con `useNotify`)                                      |
| `base-page-header`   | Cabecera de página con migas, badges y acciones                                         |
| `base-radio-group`   | Grupo de opciones excluyentes                                                           |
| `base-search-input`  | Buscador con icono y botón de limpiar                                                   |
| `base-section-title` | Título de sección con contador, icono y acciones                                        |
| `base-segmented`     | Control segmentado que se desliza si no cabe                                            |
| `base-select`        | Select accesible con buscador y panel propio                                            |
| `base-signature-pad` | Recuadro para firmar con el dedo o el ratón                                             |
| `base-skeleton`      | Esqueleto de carga, suelto o con plantillas                                             |
| `base-stat-card`     | Tarjeta de cifra, con tendencia y enlace                                                |
| `base-steps`         | Pasos de un proceso, horizontal o vertical                                              |
| `base-switch`        | Interruptor on/off                                                                      |
| `base-tabs`          | Pestañas por estado o por ruta, con contador                                            |
| `aside-filters`      | Panel lateral de filtros del data grid                                                  |
| `cell-link`          | Celda-enlace para el data grid                                                          |
| `copyable-text`      | Texto con botón de copiar                                                               |
| `kanban-board`       | Tablero kanban con drag & drop y pestañas en móvil                                      |
| `label-link`         | Etiqueta de campo que enlaza a su sección                                               |
| `pwa-update-banner`  | Banner de "hay versión nueva" (presentacional)                                          |

## Usarlo en un proyecto nuevo

Copia `src/components/base`, `src/composables` y `src/assets/css`. Con eso funciona todo.
Requisitos en el `package.json` del destino: `vue`, `vue-router` y `lucide-vue-next`,
más `@fontsource-variable/inter` y `@fontsource-variable/jetbrains-mono` si quieres las fuentes.

Detalle en [docs/guides/uso-en-proyecto-nuevo.md](docs/guides/uso-en-proyecto-nuevo.md).
