# Arquitectura

## Qué es este repo

Una **plantilla**, no una librería. No se publica en npm, no se instala como paquete y no hay
versionado entre proyectos. Al empezar un proyecto nuevo se copia lo que haga falta y desde ahí
cada copia vive su vida.

La consecuencia práctica: **la carpeta `src/components/base` tiene que poder copiarse sola y
funcionar**. Por eso los componentes se importan entre ellos con rutas relativas y no con el
alias `@`. La única excepción son los que dependen de un composable (`base-notify` →
`useNotify`, `base-confirm-modal` → `useConfirm`, `base-select`/`base-date-picker`/`base-dropdown`
→ `useFloatingPanel`, `base-tabs`/`base-segmented` → `useScrollStrip`, `base-modal` →
`useBackgroundLock`), que sí usan `@/composables/…`; si copias la carpeta base, llévate también
`src/composables` y `src/assets/css`.

Los componentes no traen i18n: los textos van en castellano y los que un proyecto querría
cambiar (placeholders, «Cerrar», «Buscar»…) son props con valor por defecto.

## Origen

Migrado desde `GestiTec/CRM/frontend/src/components/base`. El detalle de qué se trajo y qué se
quedó fuera está en [goal-migracion-crm-implementacion.md](../goals/goal-migracion-crm-implementacion.md).

En diciembre de 2026 (BAS-3) se puso al día con los componentes base de GestiTec Admin, la
versión más evolucionada: tokens, accesibilidad, data grid, select, date-picker y 20
componentes nuevos. Lo que era de su negocio (averías, notas, documentos, historial,
recordatorios, periodicidad, el modal de versión nueva, el aviso de iconos de iOS) se quedó
fuera; el detalle, en [decisions.md](decisions.md).

## Estructura

```
src/
├─ app/app.vue              shell: RouterView + los dos singletons globales
├─ assets/css/
│  ├─ variables.css         tokens — la fuente de verdad del diseño
│  ├─ reset.css             reset
│  ├─ utilities.css         utilidades y clases compartidas
│  ├─ main.css              entrada: importa fuentes + los tres anteriores
│  └─ histoire.css          ajustes solo para el sandbox de Histoire
├─ components/base/         un componente por carpeta
│  └─ internal/             piezas internas de otros componentes
├─ composables/             use-notify, use-confirm, use-clarity, use-floating-panel,
│                           use-scroll-strip, use-background-lock
├─ router/index.ts          router mínimo
├─ views/home-view/         vista de arranque (bórrala en un proyecto real)
├─ histoire.setup.ts        setup de Histoire (instala el router de pega)
├─ main.ts
└─ setupTests.ts
```

## Anatomía de un componente

Cada componente vive en su carpeta y todos los archivos comparten nombre en kebab-case:

```
base-button/
├─ base-button.vue          template + script setup
├─ base-button.css          estilos, importados desde el script
├─ base-button.spec.ts      test (Vitest + Testing Library)
└─ base-button.story.vue    story de Histoire
```

Algunos componentes llevan además módulos propios en su carpeta, que no se usan fuera:

- `base-data-grid`: `datagrid-filters.ts` (tipos y utilidades de filtrado), `grid-column.ts`,
  `use-grid-sort.ts`, `use-grid-pagination.ts`, `use-grid-selection.ts`,
  `use-column-widths.ts`, `use-column-visibility.ts`, `ellipsis.ts` (directiva),
  `grid-loading.vue` y `base-data-grid.md` (documentación larga).
- `base-date-picker`: `date-utils.ts` (formatos, días y fecha escrita, en `es-ES`).
- `base-color-picker`: `palette.ts` (la paleta por defecto); su selector libre es
  `internal/color-spectrum`.
- `base-modal`: `focus-trap.ts`.
- `base-dropdown`: `base-dropdown-item.vue` y `menu.ts`.
- `base-field`: `base-field.ts` (lo que BaseField pasa a los controles que no son nativos).
- `pwa-update-banner`: un `.md` con las instrucciones para conectarlo a un service worker.

## Piezas globales

Dos componentes se montan **una sola vez** en la raíz de la app (`app/app.vue`) y se controlan
desde cualquier sitio con su composable:

| Componente           | Composable                      | Uso                                  |
| -------------------- | ------------------------------- | ------------------------------------ |
| `base-notify`        | `useNotify` (`use-notify.ts`)   | `notify.success('Guardado')`         |
| `base-confirm-modal` | `useConfirm` (`use-confirm.ts`) | `await requestConfirm({ title: … })` |

Los dos composables guardan su estado **fuera** de la función, así que son singletons de verdad:
todos los componentes comparten la misma pila de notificaciones y la misma cola de confirmación.

## Analítica: `useClarity`

`use-clarity.ts` carga Microsoft Clarity **solo con permiso**: no pide el script hasta que el
usuario acepta las cookies analíticas, y si el Project ID está vacío no hace nada (así la
plantilla y los entornos de prueba no mandan sesiones a ningún sitio). No trae aviso de cookies:
el consentimiento lo pone cada proyecto.

```ts
// En el componente raíz, con el estado del aviso de cookies del proyecto
useClarity({ consent: () => cookieConsent.analytics })
```

El ID sale de `VITE_CLARITY_ID` (Build Variable en Coolify) o de `projectId`. Si el usuario retira
el permiso, se avisa a Clarity (`consentv2` denegado) para que deje de usar cookies.

## Dependencias externas

| Paquete                               | Para qué                                 |
| ------------------------------------- | ---------------------------------------- |
| `vue`                                 | —                                        |
| `vue-router`                          | `CellLink`, `BasePageHeader`, `BaseTabs` |
| `lucide-vue-next`                     | iconos                                   |
| `@fontsource-variable/inter`          | tipografía principal                     |
| `@fontsource-variable/jetbrains-mono` | tipografía monoespaciada                 |

Nada más. No hay Pinia, ni cliente HTTP, ni librería de fechas.

## Tengo que añadir X, ¿dónde lo pongo?

| Qué                                              | Dónde                                              |
| ------------------------------------------------ | -------------------------------------------------- |
| Un componente reutilizable en cualquier proyecto | `src/components/base/<nombre>/` con sus 4 archivos |
| Una pieza que solo usa otro componente base      | `src/components/base/internal/<nombre>/`           |
| Lógica con estado compartida entre componentes   | `src/composables/use-<algo>.ts`                    |
| Un token nuevo (color, espaciado, radio)         | `src/assets/css/variables.css`                     |
| Una utilidad CSS que usan varios componentes     | `src/assets/css/utilities.css`                     |
| Tipos que necesita más de un componente          | El módulo que los origina los exporta              |
| Documentación larga de un componente             | Un `.md` en la carpeta del componente              |

`label-link` no sabe de permisos: si el usuario no puede entrar en la sección, el proyecto no
le pasa `to` y queda como texto.

Y lo que **no** va aquí:

- **Layout de app** (sidebar, header): cada proyecto se monta el suyo. Esta plantilla no lo trae.
- **Componentes de dominio** (algo que sabe de clientes, facturas o tratos): no son base.
  Por eso `entity-notes` se quedó en el CRM.
- **Vistas**: `src/views/home-view/` existe solo como arranque de la app de ejemplo y se borra
  al empezar un proyecto real.

### La prueba del algodón

Un componente entra en `base/` si pasa las tres:

1. **No sabe nada del negocio.** Ni entidades, ni endpoints, ni permisos.
2. **Lo usarías igual en tres proyectos distintos** sin tocarlo.
3. **No arrastra dependencias nuevas** más allá de las cinco de la tabla de arriba.

Si falla alguna, no es base: es un componente del proyecto que lo necesita.
