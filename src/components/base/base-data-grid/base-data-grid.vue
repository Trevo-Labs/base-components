<template>
  <div ref="rootEl" class="base-data-grid">
    <!-- Toolbar superior: buscador + filtros + columnas + orden en modo tarjeta.
         `--sort-only` marca el caso en el que lo único que llevaría es el
         selector de orden: ahí la barra sobra en escritorio (se ordena desde las
         cabeceras) y el CSS la esconde hasta que se entra en modo tarjeta.
         Sin filas de origen (y sin estar cargando) no se pinta: buscar, filtrar
         u ordenar una tabla vacía no lleva a nada. -->
    <div
      v-if="hasToolbar"
      class="toolbar"
      :class="{ 'toolbar--sort-only': !searchable && !filters.length && !columnPicker }"
    >
      <BaseSearchInput
        v-if="searchable"
        v-model="searchQuery"
        class="search"
        :placeholder="searchPlaceholder"
      />

      <!-- Orden para el modo tarjeta: sin cabecera de columnas no hay dónde
           pulsar, así que la ordenación se saca aquí. Oculto en escritorio. -->
      <div v-if="sortableColumns.length" class="sort">
        <label class="sort-label" :for="sortSelectId">Ordenar por</label>
        <BaseSelect :id="sortSelectId" v-model="sortKey" class="sort-select">
          <option value="">Sin ordenar</option>
          <option v-for="col in sortableColumns" :key="col.key" :value="col.key">
            {{ col.label }}
          </option>
        </BaseSelect>
        <button
          type="button"
          class="sort-dir"
          :disabled="!sortState.key"
          :aria-label="sortState.dir === 'asc' ? 'Orden ascendente' : 'Orden descendente'"
          @click="toggleSortDir"
        >
          <ChevronUp v-if="sortState.dir === 'asc'" :size="16" />
          <ChevronDown v-else :size="16" />
        </button>
      </div>

      <!-- En modo tarjeta Filtros y Columnas se quedan en su icono (el CSS
           apaga el texto) para caber en la línea del orden: el nombre lo siguen
           dando `aria-label` y `title`. -->
      <BaseFilterButton
        v-if="filters.length"
        class="filter-button"
        label="Filtros"
        :active-count="activeCount"
        :aria-label="activeCount ? `Filtros (${activeCount})` : 'Filtros'"
        title="Filtros"
        @click="showFilters = true"
      />

      <!-- Qué columnas se ven. Al lado del de filtros porque son la misma idea
           —acotar lo que estás mirando—: uno quita filas y el otro, columnas. -->
      <BaseDropdown v-if="columnPicker" label="Columnas" title="Columnas" class="columns-dropdown">
        <template #trigger>
          <BaseFilterButton
            as="span"
            class="filter-button"
            :icon="Columns3"
            label="Columnas"
            :active-count="hasHidden ? hiddenCount : 0"
          />
        </template>

        <div class="base-data-grid-columns">
          <p class="title">Qué columnas se ven</p>
          <!-- Se listan TODAS, en el orden de la tabla, para que la lista se lea
               como la cabecera que se está mirando. -->
          <BaseCheckbox
            v-for="col in normalizedColumns"
            :key="col.key"
            class="item"
            :model-value="isVisible(col.key)"
            :disabled="isLastVisible(col.key)"
            :title="isLastVisible(col.key) ? 'Tiene que quedar al menos una columna' : undefined"
            @update:model-value="(visible) => setVisible(col.key, visible)"
          >
            {{ col.label }}
          </BaseCheckbox>
          <button v-if="hasHidden" type="button" class="reset" @click="showAll()">
            Mostrar todas
          </button>
        </div>
      </BaseDropdown>
    </div>

    <GridLoading
      v-if="loading"
      :class="{ 'table--measuring': isMeasuring }"
      :columns="visibleColumns"
      :grid-style="gridStyle"
      :row-class="cardRowClass"
      :column-class="columnClass"
      :selectable="selectable"
      :has-actions="!!$slots.actions"
      loading-text="Cargando…"
      actions-label="Acciones"
    />

    <div v-else-if="error" class="error" role="alert">
      <p class="error-msg">{{ error }}</p>
      <button type="button" class="error-retry" @click="emit('retry')">Reintentar</button>
    </div>

    <BaseEmptyState v-else-if="!sortedRows.length">
      <slot name="empty">
        <p>No hay datos para mostrar.</p>
      </slot>
    </BaseEmptyState>

    <div v-else :class="['table', { 'table--measuring': isMeasuring }]" role="table">
      <!-- Barra de acciones masivas: sustituye a la cabecera cuando hay selección. -->
      <div v-if="selectable && selectedCount" class="bulk-bar" role="row">
        <BaseCheckbox
          :model-value="allSelected"
          :indeterminate="someSelected"
          aria-label="Seleccionar lo que se ve"
          @update:model-value="toggleAll"
        />
        <span class="bulk-count">
          {{ selectedCount }} seleccionada{{ selectedCount === 1 ? '' : 's' }}
        </span>
        <div class="bulk-actions">
          <slot name="bulk-actions" :rows="selectedRows" :clear="clearSelection" />
        </div>
        <button
          type="button"
          class="bulk-clear"
          aria-label="Quitar la selección"
          @click="clearSelection"
        >
          <X :size="16" />
        </button>
      </div>

      <div v-else class="head" role="row" :style="gridStyle">
        <div v-if="selectable" class="th th--check" role="columnheader">
          <BaseCheckbox
            :model-value="allSelected"
            :indeterminate="someSelected"
            aria-label="Seleccionar lo que se ve"
            @update:model-value="toggleAll"
          />
        </div>
        <div
          v-for="col in visibleColumns"
          :key="col.key"
          class="th"
          :class="[alignClass(col), { 'th--sortable': isSortable(col) }]"
          :data-col="col.key"
          role="columnheader"
          :aria-sort="ariaSort(col)"
          :tabindex="isSortable(col) ? 0 : undefined"
          @click="isSortable(col) && toggleSort(col)"
          @keydown.enter.prevent="isSortable(col) && toggleSort(col)"
          @keydown.space.prevent="isSortable(col) && toggleSort(col)"
        >
          <span v-ellipsis class="th-label">{{ col.label }}</span>
          <span v-if="isSortable(col)" class="th-sort" aria-hidden="true">
            <ChevronUp
              v-if="sortState.key === col.key && sortState.dir === 'asc'"
              :size="14"
              class="th-sort-icon th-sort-icon--active"
            />
            <ChevronDown
              v-else-if="sortState.key === col.key && sortState.dir === 'desc'"
              :size="14"
              class="th-sort-icon th-sort-icon--active"
            />
            <ChevronsUpDown v-else :size="14" class="th-sort-icon" />
          </span>
        </div>
        <div v-if="$slots.actions" class="th th--actions" role="columnheader">
          <!-- Solo para el lector de pantalla: la columna son botones de icono y
               su menú, y a 48-56 px la palabra se cortaba («Accion…»). -->
          <span class="sr-only">Acciones</span>
        </div>
      </div>

      <div
        v-for="(row, i) in visibleRows"
        :key="rowKey ? ((row as Record<string, unknown>)[rowKey] as string) : i"
        :class="[
          'row',
          cardRowClass,
          { 'row--clickable': hasRowClick, 'row--selected': isSelected(row) },
        ]"
        :style="gridStyle"
        role="row"
        @click="emit('row-click', row)"
      >
        <div v-if="selectable" class="td td--check" role="cell" @click.stop>
          <BaseCheckbox
            :model-value="isSelected(row)"
            aria-label="Seleccionar fila"
            @update:model-value="toggleRow(row)"
          />
        </div>
        <div
          v-for="col in visibleColumns"
          :key="col.key"
          v-ellipsis
          class="td"
          :class="columnClass(col)"
          :data-col="col.key"
          :data-label="col.label"
          role="cell"
        >
          <template v-if="$slots[`cell-${col.key}`]">
            <slot :name="`cell-${col.key}`" :row="row" :value="cellValue(row, col.key)" />
          </template>
          <span v-else class="td-text">{{ cellValue(row, col.key) ?? '—' }}</span>
        </div>
        <div v-if="$slots.actions" class="td td--actions" role="cell" @click.stop>
          <slot name="actions" :row="row" />
        </div>
      </div>
    </div>

    <!-- Pie: cuántas hay, siempre (una tabla sin cierre deja la caja abierta),
         y la paginación cuando hay filas de sobra. `#footer="{ rows }"` cambia
         el recuento por lo que cierre esa tabla: el total de un desglose, por
         ejemplo. -->
    <div v-if="!loading && !error && sortedRows.length" class="footer">
      <slot name="footer" :rows="sortedRows">
        <span class="footer-count">
          {{ sortedRows.length }} resultado{{ sortedRows.length === 1 ? '' : 's' }}
        </span>
      </slot>

      <div v-if="showPagination" class="pagination">
        <div class="pagination-size">
          <label :for="pageSizeId">Filas por página</label>
          <BaseSelect :id="pageSizeId" v-model="pageSizeText" class="pagination-select">
            <option v-for="opt in pageSizeOptions" :key="opt" :value="String(opt)">
              {{ opt }}
            </option>
          </BaseSelect>
        </div>
        <div class="pagination-nav">
          <span class="pagination-range">
            {{ rangeStart }}–{{ rangeEnd }} de {{ sortedRows.length }}
          </span>
          <button
            type="button"
            class="pagination-btn"
            :disabled="currentPage <= 1"
            aria-label="Página anterior"
            @click="goToPage(currentPage - 1)"
          >
            <ChevronLeft :size="16" />
          </button>
          <span class="pagination-page">{{ currentPage }} / {{ totalPages }}</span>
          <button
            type="button"
            class="pagination-btn"
            :disabled="currentPage >= totalPages"
            aria-label="Página siguiente"
            @click="goToPage(currentPage + 1)"
          >
            <ChevronRight :size="16" />
          </button>
        </div>
      </div>
    </div>

    <AsideFilters
      v-if="filters.length"
      v-model="showFilters"
      :filters="filtersBase"
      :values="panelValues"
      @apply="onApplyFilters"
    />
  </div>
</template>

<script setup lang="ts" generic="T">
import './base-data-grid.css'
import { computed, getCurrentInstance, ref, useSlots } from 'vue'
import {
  X,
  Columns3,
  ChevronUp,
  ChevronDown,
  ChevronsUpDown,
  ChevronLeft,
  ChevronRight,
} from 'lucide-vue-next'
import BaseEmptyState from '../base-empty-state/base-empty-state.vue'
import AsideFilters from '../aside-filters/aside-filters.vue'
import BaseSearchInput from '../base-search-input/base-search-input.vue'
import BaseFilterButton from '../base-filter-button/base-filter-button.vue'
import BaseCheckbox from '../base-checkbox/base-checkbox.vue'
import BaseDropdown from '../base-dropdown/base-dropdown.vue'
import BaseSelect from '../base-select/base-select.vue'
import GridLoading from './grid-loading.vue'
import {
  applyFilters,
  emptyFilterValues,
  countActiveFilters,
  type FilterConfig,
  type FilterValues,
  type Accessor,
} from './datagrid-filters'
import { alignClass, normalizeColumn, type GridColumn } from './grid-column'
import { vEllipsis } from './ellipsis'
import { useColumnWidths } from './use-column-widths'
import { useColumnVisibility } from './use-column-visibility'
import { useGridSort } from './use-grid-sort'
import { useGridPagination } from './use-grid-pagination'
import { useGridSelection } from './use-grid-selection'

defineOptions({ inheritAttrs: false })

const props = withDefaults(
  defineProps<{
    columns: GridColumn[]
    rows: T[]
    rowKey?: string
    loading?: boolean
    /** Mensaje de error de carga. Si se pasa, el grid muestra el estado de error con reintento. */
    error?: string | null
    /**
     * Ancho fijo de la columna de acciones. Por defecto, lo justo para el menú
     * de tres puntos; solo se sube cuando la columna lleva botones con texto.
     */
    actionsWidth?: string
    /** Activa la columna de selección múltiple y la barra de acciones masivas. */
    selectable?: boolean
    /** Muestra el buscador de texto en la toolbar superior. */
    searchable?: boolean
    /** Placeholder del buscador. */
    searchPlaceholder?: string
    /** Campo(s) sobre los que busca el buscador de texto. */
    searchAccessor?: Accessor<T>
    /** Filtros del panel lateral. Si se pasan, aparece el botón «Filtros». */
    filters?: FilterConfig<T>[]
    /**
     * Deja elegir qué columnas se ven, con un botón al lado del de filtros.
     * Apagado por defecto: en una tabla de tres columnas el botón es ruido. Es
     * también lo que habilita las columnas `secondary`, que nacen escondidas.
     */
    columnPicker?: boolean
    /**
     * Con qué nombre se recuerda la elección de columnas (en `localStorage`).
     * Sin esto la elección dura lo que la pantalla. Lo pone la vista y no se
     * deduce de la ruta a propósito: una pantalla puede tener dos tablas.
     */
    gridId?: string
    /** Tamaño de página inicial. Debe estar en `pageSizeOptions`. Por defecto 25. */
    pageSize?: number
    /** Opciones del selector de tamaño de página. */
    pageSizeOptions?: number[]
    /** Idioma para ordenar textos (`localeCompare`). */
    locale?: string
  }>(),
  {
    error: null,
    actionsWidth: '56px',
    searchPlaceholder: 'Buscar...',
    searchAccessor: undefined,
    filters: () => [],
    gridId: undefined,
    pageSize: 25,
    pageSizeOptions: () => [25, 50, 100, 150, 200],
    locale: 'es-ES',
  }
)

const emit = defineEmits<{ 'row-click': [row: T]; retry: [] }>()

// Filas seleccionadas (v-model:selected). La vista decide qué hacer con ellas.
const selected = defineModel<T[]>('selected', { default: () => [] })

const slots = useSlots()

/** `width: '3'` es un reparto: se pasa a `flex` antes de medir nada. */
const normalizedColumns = computed(() => props.columns.map(normalizeColumn))

// ── Búsqueda y filtros ──────────────────────────────────────────────────────
// El grid es genérico en T, pero AsideFilters y las utilidades tratan la fila
// como un registro plano. Exponemos los filtros como `FilterConfig` sin genérico
// para casar los tipos sin propagar T a todo el subsistema de filtros.
const filtersBase = computed(() => props.filters as FilterConfig[])

// La búsqueda es un v-model opcional (`v-model:search`): sin binding funciona
// como estado local del grid, y con él la vista puede sembrarla (p. ej. desde
// un query param) o leerla.
const searchQuery = defineModel<string>('search', { default: '' })
const showFilters = ref(false)

/**
 * Los filtros del panel, como v-model opcional (`v-model:filter-values`).
 *
 * Sin binding es estado interno del grid, igual que el buscador. Con él, la
 * vista puede llegar con un filtro ya puesto y leer lo que el usuario cambie.
 * Se acepta PARCIAL: `{ estado: 'activo' }` basta, y el resto se rellena con
 * los valores vacíos de cada tipo.
 */
const filterValues = defineModel<FilterValues>('filterValues', { default: () => ({}) })

const panelValues = computed<FilterValues>(() => ({
  ...emptyFilterValues(filtersBase.value),
  ...filterValues.value,
}))

const activeCount = computed(() => countActiveFilters(filtersBase.value, panelValues.value))

function onApplyFilters(values: FilterValues) {
  filterValues.value = values
}

/** Filas ya filtradas por buscador + panel (sin ordenar ni paginar todavía). */
const filteredRows = computed(() =>
  applyFilters(props.rows, {
    searchQuery: props.searchable ? searchQuery.value : '',
    searchAccessor: props.searchAccessor,
    filters: props.filters,
    values: panelValues.value,
  })
)

// ── Qué columnas se ven ─────────────────────────────────────────────────────
// Solo afecta a lo que se PINTA. El buscador, los filtros y el orden siguen
// trabajando sobre las filas enteras.
const { visibleColumns, isVisible, isLastVisible, setVisible, showAll, hasHidden, hiddenCount } =
  useColumnVisibility(
    normalizedColumns,
    computed(() => props.gridId),
    computed(() => props.columnPicker)
  )

// ── Orden, páginas y selección ──────────────────────────────────────────────
// El orden en el que se encadenan importa: se filtra, se ordena lo filtrado,
// se pagina lo ordenado y se selecciona sobre lo que se está viendo.
const {
  sortState,
  sortedRows,
  sortableColumns,
  sortSelectId,
  sortKey,
  isSortable,
  toggleSort,
  toggleSortDir,
  ariaSort,
} = useGridSort<T>(
  filteredRows,
  () => normalizedColumns.value,
  () => props.locale
)

const {
  pageSizeId,
  pageSize,
  currentPage,
  totalPages,
  showPagination,
  visibleRows,
  rangeStart,
  rangeEnd,
  goToPage,
} = useGridPagination<T>(sortedRows, {
  pageSize: props.pageSize,
  pageSizeOptions: () => props.pageSizeOptions,
})

// BaseSelect trabaja con strings; el tamaño de página es un número.
const pageSizeText = computed({
  get: () => String(pageSize.value),
  set: (value: string) => {
    pageSize.value = Number(value)
  },
})

const {
  isSelected,
  selectedRows,
  selectedCount,
  allSelected,
  someSelected,
  toggleRow,
  toggleAll,
  clearSelection,
} = useGridSelection<T>(visibleRows, selected, () => props.rowKey)

// `row-click` está declarado como emit, así que Vue lo consume y no aparece en
// `attrs`. Lo detectamos en los props crudos del vnode (donde sí figura como
// `onRowClick`) para saber si las filas son clicables.
const instance = getCurrentInstance()
const hasRowClick = computed(() => !!instance?.vnode.props?.onRowClick)

// Acceso genérico al valor de una celda. En una función (no en el template)
// para no meter casts con `<...>` dentro de interpolaciones {{ }}, que rompen
// el parser HTML de Prettier.
function cellValue(row: T, key: string): unknown {
  return (row as Record<string, unknown>)[key]
}

// ── Anchos de columna ───────────────────────────────────────────────────────
// Cada columna mide lo que su contenido pide, con tope (ver use-column-widths).
// Mientras se mide, todas van a `max-content` para leer el ancho natural.
//
// Va como custom property y no como `grid-template-columns` directo a
// propósito: un estilo inline gana a cualquier regla del CSS, y el modo
// tarjeta necesita sustituir el reparto de columnas sin `!important`.
const rootEl = ref<HTMLElement | null>(null)
const { tracks, isMeasuring } = useColumnWidths(rootEl, visibleColumns, visibleRows, {
  isLoading: () => props.loading,
  reserved: () =>
    (props.selectable ? 44 : 0) + (slots.actions ? Number.parseFloat(props.actionsWidth) : 0),
})

const gridStyle = computed(() => {
  const cols = isMeasuring.value
    ? visibleColumns.value.map((c) => (c.width ? c.width : 'max-content'))
    : [...tracks.value]
  if (props.selectable) cols.unshift('44px')
  if (slots.actions) cols.push(props.actionsWidth)
  return { '--grid-cols': cols.join(' ') }
})

// ── Modo tarjeta ────────────────────────────────────────────────────────────
// La forma de tarjeta la decide una container query; aquí solo se marcan en el
// DOM las piezas que esa regla necesita encontrar.
const primaryKey = computed(() => visibleColumns.value.find((c) => c.primary)?.key)

const cardRowClass = computed(() => ({
  'row--with-primary': !!primaryKey.value,
  'row--with-check': props.selectable,
}))

function columnClass(col: GridColumn) {
  return [
    alignClass(col),
    {
      'td--primary': col.key === primaryKey.value,
      'td--no-mobile': col.mobile === false,
    },
  ]
}

const hasToolbar = computed(
  () =>
    (props.rows.length > 0 || props.loading) &&
    (props.searchable ||
      props.filters.length > 0 ||
      sortableColumns.value.length > 0 ||
      props.columnPicker)
)
</script>
