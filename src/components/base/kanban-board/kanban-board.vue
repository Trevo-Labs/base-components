<template>
  <div class="kanban-board">
    <div v-if="stats?.length" class="stats">
      <div
        v-for="stat in stats"
        :key="stat.label"
        :class="['stat', stat.variant ? `stat--${stat.variant}` : '']"
      >
        <span class="stat-label">{{ stat.label }}</span>
        <span class="stat-value">{{ stat.value }}</span>
      </div>
    </div>

    <!-- En estrecho (el móvil) las columnas no caben una al lado de otra: una
         tira con todas, cada una con su número, y debajo solo la elegida. Se
         salta a cualquiera de un toque, o a la de al lado deslizando. En ancho
         esta tira no se pinta (CSS) y el tablero es el de siempre. -->
    <div
      v-if="columns.length > 1"
      ref="strip"
      class="strip"
      role="tablist"
      :aria-label="selectorLabel"
    >
      <button
        v-for="col in columns"
        :id="`${uid}-tab-${col.key}`"
        :key="col.key"
        type="button"
        role="tab"
        :aria-selected="col.key === activeKey"
        :aria-controls="`${uid}-col-${col.key}`"
        :tabindex="col.key === activeKey ? 0 : -1"
        :class="[
          'strip-tab',
          col.variant ? `strip-tab--${col.variant}` : '',
          { 'strip-tab--active': col.key === activeKey },
        ]"
        :data-col="col.key"
        @click="select(col.key)"
        @keydown="onStripKeydown"
      >
        <span class="strip-name">{{ col.label }}</span>
        <span class="strip-count">{{ itemsByColumn[col.key]?.length ?? 0 }}</span>
      </button>
    </div>

    <!-- `--more-*`: hacia qué lado quedan columnas fuera; ese borde se
         difumina, que es la pista de que el tablero sigue. -->
    <div
      ref="board"
      :class="[
        'board',
        {
          'board--with-strip': columns.length > 1,
          'board--more-start': hasMoreStart,
          'board--more-end': hasMoreEnd,
        },
      ]"
      @scroll.passive="measureOverflow"
      @touchstart.passive="onTouchStart"
      @touchend.passive="onTouchEnd"
    >
      <div
        v-for="col in columns"
        :id="`${uid}-col-${col.key}`"
        :key="col.key"
        :class="[
          'col',
          col.variant ? `col--${col.variant}` : '',
          { 'col--active': col.key === activeKey },
        ]"
      >
        <div class="col-header">
          <div class="col-heading">
            <!-- Una línea con elipsis (CSS): el `title` deja leer el nombre
                 entero de una columna larga cuando es estrecha. -->
            <span class="col-name" :title="col.label">{{ col.label }}</span>
            <span v-if="col.detail" class="col-detail" :title="col.detail">
              {{ col.detail }}
            </span>
          </div>
          <div class="col-header-end">
            <span class="col-count">{{ itemsByColumn[col.key]?.length ?? 0 }}</span>
            <button
              v-if="col.removable"
              type="button"
              class="col-hide"
              :title="hideColumnLabel"
              :aria-label="`${hideColumnLabel}: ${col.label}`"
              @click="emit('remove-column', col.key)"
            >
              <X :size="14" aria-hidden="true" />
            </button>
          </div>
        </div>
        <div class="col-body" @dragover.prevent @drop="onDrop($event, col.key)">
          <div
            v-for="item in itemsByColumn[col.key] ?? []"
            :key="itemId(item)"
            :class="['item', { 'item--card': card, 'item--draggable': draggable }]"
            :draggable="draggable ? 'true' : undefined"
            @dragstart="onDragStart($event, itemId(item))"
            @click="emit('item-click', item)"
          >
            <slot :item="item" />
            <div v-if="$slots.actions" class="item-actions" @click.stop>
              <slot name="actions" :item="item" />
            </div>
          </div>
          <div v-if="!itemsByColumn[col.key]?.length" class="col-empty">
            {{ emptyText }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts" generic="T, K extends string">
import './kanban-board.css'
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  useId,
  useTemplateRef,
  watch,
} from 'vue'
import { X } from 'lucide-vue-next'

export interface KanbanColumn<K extends string> {
  key: K
  label: string
  /** Una línea bajo el nombre: lo que hay que saber de la columna («2 sin responsable»). */
  detail?: string
  /** Pinta la columna como terminal (p. ej. cierre): éxito o peligro. */
  variant?: 'success' | 'danger'
  /** Muestra un botón para ocultar la columna del tablero (solo columnas terminales). */
  removable?: boolean
}

export interface KanbanStat {
  label: string
  value: string | number
  variant?: 'success' | 'danger'
}

const props = withDefaults(
  defineProps<{
    columns: KanbanColumn<K>[]
    items: T[]
    columnKey: (item: T) => K
    itemId: (item: T) => string
    emptyText?: string
    /** Aplica el estilo de tarjeta (borde, sombra, hover) a cada item. */
    card?: boolean
    /** Barra de métricas opcional encima del tablero. */
    stats?: KanbanStat[]
    /** Arrastrar tarjetas entre columnas (emite `move-item`). */
    draggable?: boolean
    /** Cómo se llama la tira de columnas del móvil para un lector de pantalla. */
    selectorLabel?: string
    /** Texto del botón de ocultar columna. */
    hideColumnLabel?: string
  }>(),
  {
    emptyText: 'Sin elementos',
    card: false,
    stats: undefined,
    draggable: true,
    selectorLabel: 'Columnas',
    hideColumnLabel: 'Ocultar columna',
  }
)

const emit = defineEmits<{
  'move-item': [id: string, column: K]
  'item-click': [item: T]
  'remove-column': [column: K]
}>()

const itemsByColumn = computed(() => {
  const map = {} as Record<K, T[]>
  for (const item of props.items) {
    const key = props.columnKey(item)
    ;(map[key] ??= []).push(item)
  }
  return map
})

// ── Arrastrar ───────────────────────────────────────────────────────────────

let draggingId = ''

function onDragStart(e: DragEvent, id: string) {
  if (!props.draggable) return
  draggingId = id
  e.dataTransfer?.setData('text/plain', id)
}

function onDrop(e: DragEvent, column: K) {
  e.preventDefault()
  if (!props.draggable) return
  const id = draggingId || e.dataTransfer?.getData('text/plain')
  draggingId = ''
  if (!id) return
  emit('move-item', id, column)
}

// ── La columna que se ve en el móvil ────────────────────────────────────────
// En ancho se ven todas y esto no se nota. Arranca en la primera que tiene
// algo: abrir el tablero y caer en una columna vacía obliga a buscar.

const uid = useId()
const chosenKey = ref<K | null>(null)

const activeKey = computed<K | undefined>(() => {
  const keys = props.columns.map((c) => c.key)
  if (chosenKey.value !== null && keys.includes(chosenKey.value)) return chosenKey.value
  return props.columns.find((c) => itemsByColumn.value[c.key]?.length)?.key ?? keys[0]
})

const strip = useTemplateRef<HTMLElement>('strip')

function select(key: K) {
  chosenKey.value = key
}

// La elegida, siempre a la vista en la tira: con muchas columnas, la séptima
// queda fuera de la pantalla y no se sabría dónde se está.
watch(activeKey, async (key) => {
  await nextTick()
  const tab = strip.value?.querySelector<HTMLElement>(`[data-col="${key}"]`)
  tab?.scrollIntoView?.({ block: 'nearest', inline: 'center', behavior: 'smooth' })
})

function step(delta: 1 | -1) {
  const i = props.columns.findIndex((c) => c.key === activeKey.value)
  const next = props.columns[i + delta]
  if (next) select(next.key)
  return next
}

/** Flechas, Inicio y Fin entre las pestañas, como en cualquier tablist. */
function onStripKeydown(e: KeyboardEvent) {
  let target: KanbanColumn<K> | undefined
  if (e.key === 'ArrowRight') target = step(1)
  else if (e.key === 'ArrowLeft') target = step(-1)
  else if (e.key === 'Home') target = props.columns[0]
  else if (e.key === 'End') target = props.columns[props.columns.length - 1]
  else return
  e.preventDefault()
  if (!target) return
  const key = target.key
  select(key)
  void nextTick(() => strip.value?.querySelector<HTMLElement>(`[data-col="${key}"]`)?.focus())
}

// Deslizar a los lados pasa a la columna de al lado. Solo si el gesto es
// claramente horizontal: el que baja la lista con el dedo un poco torcido no
// tiene que cambiar de columna.
const SWIPE_THRESHOLD_PX = 50
let touchStart: { x: number; y: number } | null = null

function onTouchStart(e: TouchEvent) {
  const t0 = e.touches[0]
  touchStart = e.touches.length === 1 && t0 ? { x: t0.clientX, y: t0.clientY } : null
}

function onTouchEnd(e: TouchEvent) {
  const start = touchStart
  touchStart = null
  const t1 = e.changedTouches[0]
  if (!start || !t1 || props.columns.length < 2) return
  // En ancho no hay tira: el dedo desplaza el tablero, no cambia nada.
  if (!strip.value || getComputedStyle(strip.value).display === 'none') return
  const dx = t1.clientX - start.x
  const dy = t1.clientY - start.y
  if (Math.abs(dx) < SWIPE_THRESHOLD_PX || Math.abs(dx) < Math.abs(dy) * 1.5) return
  step(dx < 0 ? 1 : -1)
}

// ── Hay más columnas a un lado ──────────────────────────────────────────────
// Con más columnas de las que caben, el tablero se desliza de lado: el borde
// por el que quedan se difumina.
const board = useTemplateRef<HTMLElement>('board')
const hasMoreStart = ref(false)
const hasMoreEnd = ref(false)

function measureOverflow() {
  const el = board.value
  if (!el) return
  // Un píxel de margen: con zoom el scroll se queda en fracciones.
  hasMoreStart.value = el.scrollLeft > 1
  hasMoreEnd.value = el.scrollLeft + el.clientWidth < el.scrollWidth - 1
}

let observer: ResizeObserver | null = null
onMounted(() => {
  measureOverflow()
  if (typeof ResizeObserver !== 'undefined' && board.value) {
    observer = new ResizeObserver(measureOverflow)
    observer.observe(board.value)
  }
})
onBeforeUnmount(() => observer?.disconnect())
watch(
  () => props.columns.length,
  () => nextTick(measureOverflow)
)
</script>
