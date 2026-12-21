<template>
  <div
    ref="root"
    class="base-date-picker"
    :class="[attrsClass, { 'base-date-picker--arrows': arrows }]"
    :style="attrsStyle"
  >
    <!-- ‹ ›: el periodo anterior o el siguiente. Lo calcula quien lo usa: el
         selector solo avisa. -->
    <button
      v-if="arrows"
      type="button"
      class="step"
      :aria-label="previousLabel"
      :disabled="disabled"
      @click="emit('previous')"
    >
      <ChevronLeft :size="16" aria-hidden="true" />
    </button>
    <button
      :id="id"
      type="button"
      :class="[
        'trigger',
        {
          'trigger--open': open,
          'trigger--error': error,
          'trigger--readonly': readonly,
        },
      ]"
      :disabled="disabled"
      :aria-disabled="readonly || disabled"
      :aria-expanded="open"
      aria-haspopup="dialog"
      @click="toggle"
      @keydown="onTriggerKeydown"
    >
      <CalendarDays v-if="!readonly && presets?.length" :size="16" class="icon" />
      <span :class="['value', { 'value--placeholder': !modelValue }]">
        <template v-if="chosenPreset">
          <strong class="preset-label">{{ chosenPreset.label }}</strong>
          ·
        </template>
        {{ modelValue ? formatDisplay(modelValue) : placeholder || placeholderText }}
      </span>
      <component
        :is="presets?.length ? ChevronDown : withTime ? CalendarClock : CalendarDays"
        v-if="!readonly"
        :size="16"
        class="icon"
      />
    </button>
    <button
      v-if="arrows"
      type="button"
      class="step"
      :aria-label="nextLabel"
      :disabled="disabled || nextDisabled"
      @click="emit('next')"
    >
      <ChevronRight :size="16" aria-hidden="true" />
    </button>

    <Teleport to="body">
      <Transition name="date-pop">
        <div
          v-if="open"
          ref="panel"
          :class="[
            'base-date-picker-panel',
            {
              'base-date-picker-panel--presets': presets?.length,
              'base-date-picker-panel--sheet': isSheet,
            },
          ]"
          role="dialog"
          :style="panelStyle"
          @keydown.esc.stop.prevent="closeAndRefocus"
        >
          <!-- Escribir la fecha: con el papel delante es lo natural, y llegar a
               una fecha de hace años a golpe de flecha no lo es. -->
          <input
            ref="typedEl"
            v-model="typed"
            :class="['typed', { 'typed--error': isTypedInvalid }]"
            type="text"
            inputmode="numeric"
            autocomplete="off"
            :placeholder="placeholderText"
            :aria-label="typeHint"
            :aria-invalid="isTypedInvalid"
            @keydown.enter.prevent="applyTyped"
          />
          <div class="body">
            <!-- Los rangos rápidos: elegir uno aplica y cierra. -->
            <div v-if="presets?.length" class="presets">
              <button
                v-for="p in presets"
                :key="p.value"
                type="button"
                :class="['preset', { 'preset--active': p.value === activePreset }]"
                :aria-pressed="p.value === activePreset"
                @click="choosePreset(p.value)"
              >
                {{ p.label }}
              </button>
            </div>
            <DatePickerCalendar
              :month-label="monthLabel"
              :weekdays="WEEKDAYS"
              :cells="cells"
              :selected-date="range ? '' : selectedDate"
              :range-from="range ? (pendingStart ?? rangeEnds.from) : undefined"
              :range-to="range && !pendingStart ? rangeEnds.to : undefined"
              @prev-month="viewDate = addMonths(viewDate, -1)"
              @next-month="viewDate = addMonths(viewDate, 1)"
              @prev-year="viewDate = addMonths(viewDate, -12)"
              @next-year="viewDate = addMonths(viewDate, 12)"
              @choose-day="chooseDay"
            />

            <DatePickerTimeColumns
              v-if="withTime"
              ref="timeColumns"
              :selected-hour="selectedHour"
              :selected-minute="selectedMinute"
              @choose-hour="chooseHour"
              @choose-minute="chooseMinute"
            />
          </div>

          <!-- Lo que acompaña al periodo (p. ej. «Comparar con»). -->
          <slot name="extra" />

          <div class="foot">
            <button type="button" class="action" @click="clear">Borrar</button>
            <button type="button" class="action action--primary" @click="chooseNow">
              {{ withTime ? 'Ahora' : 'Hoy' }}
            </button>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import './base-date-picker.css'
import { ref, computed, inject, nextTick, useAttrs, useId, useTemplateRef } from 'vue'
import {
  CalendarDays,
  CalendarClock,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
} from 'lucide-vue-next'
import DatePickerCalendar, {
  type DateCell,
} from '../internal/date-picker-calendar/date-picker-calendar.vue'
import DatePickerTimeColumns from '../internal/date-picker-time-columns/date-picker-time-columns.vue'
import { useFloatingPanel } from '@/composables/use-floating-panel'
import {
  addMonths,
  formatDay,
  formatMonthYear,
  formatShortRange,
  parseIsoDay,
  parseTypedDate,
  startOfMonth,
  toIsoDay,
} from './date-utils'

defineOptions({ inheritAttrs: false })

export interface DatePreset {
  value: string
  label: string
}

const props = withDefaults(
  defineProps<{
    /** ISO `AAAA-MM-DD`; con `withTime`, `AAAA-MM-DDTHH:mm`; con `range`, `desde/hasta`. */
    modelValue?: string
    placeholder?: string
    disabled?: boolean
    readonly?: boolean
    withTime?: boolean
    error?: boolean
    /**
     * Un rango en el mismo selector: el primer clic es el primer día y el
     * segundo, el último. El valor va como intervalo ISO, `desde/hasta`
     * (`2026-12-03/2026-12-14`); un solo día, `2026-12-03/2026-12-03`.
     */
    range?: boolean
    /**
     * Rangos rápidos («Este mes», «Este año»…), en una columna junto al
     * calendario. Solo con `range`. Quien lo usa calcula sus fechas: el
     * selector emite `preset` con el elegido y cierra.
     */
    presets?: DatePreset[]
    /** El rango rápido que es el valor de ahora; sale en el botón con sus fechas. */
    activePreset?: string
    /** ‹ › a los lados, que emiten `previous` y `next`. */
    arrows?: boolean
    /** › apagada (p. ej. el siguiente periodo empezaría después de hoy). */
    nextDisabled?: boolean
    previousLabel?: string
    nextLabel?: string
    /** Nombre accesible del campo para escribir la fecha. */
    typeHint?: string
  }>(),
  {
    previousLabel: 'Periodo anterior',
    nextLabel: 'Periodo siguiente',
    typeHint: 'Escribe la fecha y pulsa Intro',
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
  preset: [value: string]
  previous: []
  next: []
}>()

const WEEKDAYS = ['L', 'M', 'X', 'J', 'V', 'S', 'D']
/** Por debajo de este ancho, con rangos rápidos, el panel sale como hoja inferior. */
const SHEET_MAX_WIDTH = 560
const GAP = 4

const placeholderText = computed(() =>
  props.range ? 'dd/mm/aaaa – dd/mm/aaaa' : props.withTime ? 'dd/mm/aaaa --:--' : 'dd/mm/aaaa'
)

const chosenPreset = computed(() => props.presets?.find((p) => p.value === props.activePreset))

const attrs = useAttrs()
const attrsClass = computed(() => attrs.class)
const attrsStyle = computed(() => attrs.style)

// Dentro de un BaseField adopta su id para enlazar el <label for> con el trigger.
const injectedId = inject<string | undefined>('baseFieldId', undefined)
const ownId = useId()
const id = injectedId ?? ownId

const root = useTemplateRef<HTMLElement>('root')
const timeColumns = ref<InstanceType<typeof DatePickerTimeColumns> | null>(null)
const typedEl = ref<HTMLInputElement | null>(null)
const typed = ref('')
const isTypedInvalid = ref(false)
const isSheet = ref(false)

const {
  open,
  panelStyle,
  openPanel,
  close: closePanel,
} = useFloatingPanel({
  triggerEl: root,
  panelEl: useTemplateRef<HTMLElement>('panel'),
  position: (r, el): Record<string, string> => {
    isSheet.value = !!props.presets?.length && window.innerWidth < SHEET_MAX_WIDTH
    if (isSheet.value) return { left: '0', right: '0', bottom: '0' }
    const h = el.offsetHeight
    const w = el.offsetWidth
    const fitsBelow = r.bottom + h + GAP <= window.innerHeight
    const fitsAbove = r.top - h - GAP > 0
    const left = Math.max(GAP, Math.min(r.left, window.innerWidth - w - GAP))
    if (fitsBelow || !fitsAbove) {
      // Abajo; y si no cabe ni abajo ni arriba (un móvil, el campo a media
      // pantalla), se sube lo justo para quedar entero dentro de la ventana. Si
      // se saliera por abajo, cada scroll para alcanzarlo lo recolocaría y no
      // habría forma de pulsar «Hoy».
      const top = fitsBelow ? r.bottom + GAP : Math.max(GAP, window.innerHeight - h - GAP)
      return { left: `${left}px`, top: `${top}px` }
    }
    return { left: `${left}px`, bottom: `${window.innerHeight - r.top + GAP}px` }
  },
  // Recolocamos al hacer scroll (p.ej. dentro de un modal) en vez de cerrar.
  onScroll: 'reposition',
})

// Mes que se está mostrando (primer día del mes visible).
const viewDate = ref(startOfMonth(props.modelValue ? parseIsoDay(props.modelValue) : new Date()))

const selectedDate = computed(() => (props.modelValue ? props.modelValue.split('T')[0] : ''))

/** Las dos puntas del rango (`range`). */
const rangeEnds = computed(() => {
  const [from = '', to = ''] = (props.range && props.modelValue ? props.modelValue : '').split('/')
  return { from, to }
})
/** Elegido el primer día y aún no el último. */
const pendingStart = ref<string | null>(null)

const timePart = computed(() => props.modelValue?.split('T')[1] ?? '')
const selectedHour = computed(() => {
  const h = parseInt(timePart.value.split(':')[0] ?? '', 10)
  return Number.isNaN(h) ? null : h
})
const selectedMinute = computed(() => {
  const m = parseInt(timePart.value.split(':')[1] ?? '', 10)
  return Number.isNaN(m) ? null : m
})

const monthLabel = computed(() => formatMonthYear(viewDate.value))

const cells = computed<DateCell[]>(() => {
  const first = startOfMonth(viewDate.value)
  // getDay(): 0=domingo. Queremos lunes primero.
  const offset = (first.getDay() + 6) % 7
  const start = new Date(first)
  start.setDate(first.getDate() - offset)

  const todayIso = toIsoDay(new Date())
  const month = viewDate.value.getMonth()
  const out: DateCell[] = []
  for (let i = 0; i < 42; i++) {
    const d = new Date(start)
    d.setDate(start.getDate() + i)
    const iso = toIsoDay(d)
    out.push({
      iso,
      day: d.getDate(),
      inMonth: d.getMonth() === month,
      isToday: iso === todayIso,
    })
  }
  return out
})

async function toggle() {
  if (props.disabled || props.readonly) return
  if (open.value) {
    closePanel()
    return
  }
  // Al abrir, muestra el mes del valor seleccionado (o el actual).
  viewDate.value = startOfMonth(props.modelValue ? parseIsoDay(props.modelValue) : new Date())
  pendingStart.value = null
  typed.value = props.modelValue ? formatDisplay(props.modelValue) : ''
  isTypedInvalid.value = false
  await openPanel()
  // Sin desplazar la página: el panel va fijo, y el scroll que provoca el foco
  // lo recolocaba sin parar (en un formulario largo o en el móvil, «Hoy» no
  // llegaba a quedarse quieto para poder pulsarlo).
  typedEl.value?.focus({ preventScroll: true })
  typedEl.value?.select()
  if (props.withTime) scrollTimeIntoView()
}

/** Cierra y devuelve el foco al trigger, para seguir con el formulario. */
function closeAndRefocus() {
  closePanel()
  document.getElementById(id)?.focus()
}

function choosePreset(value: string) {
  emit('preset', value)
  closePanel()
}

// Recompone el valor emitido a partir de fecha + hora. Con withTime, si aún no
// hay hora elegida usa 00:00 como base.
function emitValue(date: string, hour: number | null, minute: number | null) {
  if (!props.withTime) {
    emit('update:modelValue', date)
    return
  }
  emit('update:modelValue', `${date}T${pad(hour ?? 0)}:${pad(minute ?? 0)}`)
}

function chooseDay(date: string) {
  if (props.range) {
    const start = pendingStart.value
    if (!start) {
      pendingStart.value = date
      return
    }
    // Al revés también vale: el rango va del menor al mayor.
    const [from, to] = start <= date ? [start, date] : [date, start]
    pendingStart.value = null
    emit('update:modelValue', `${from}/${to}`)
    closePanel()
    return
  }
  emitValue(date, selectedHour.value, selectedMinute.value)
  // Con hora: no cerramos, el usuario aún ajusta la hora. Sin hora: cerramos.
  if (!props.withTime) closePanel()
}

function chooseHour(h: number) {
  const date = selectedDate.value || toIsoDay(new Date())
  emitValue(date, h, selectedMinute.value ?? 0)
}

function chooseMinute(m: number) {
  const date = selectedDate.value || toIsoDay(new Date())
  emitValue(date, selectedHour.value ?? 0, m)
}

function chooseNow() {
  const now = new Date()
  if (props.withTime) {
    // Redondea al múltiplo de 5 minutos más cercano para casar con la lista. Lo hace
    // Date, que lleva el desborde a la hora y al día: 14:58 → 15:00, 23:58 → 00:00 de mañana.
    const rounded = new Date(now)
    rounded.setSeconds(0, 0)
    rounded.setMinutes(Math.round(now.getMinutes() / 5) * 5)
    emitValue(toIsoDay(rounded), rounded.getHours(), rounded.getMinutes())
    scrollTimeIntoView()
  } else if (props.range) {
    emit('update:modelValue', `${toIsoDay(now)}/${toIsoDay(now)}`)
    closePanel()
  } else {
    emitValue(toIsoDay(now), null, null)
    closePanel()
  }
}

/** Intro en el campo: si es una fecha que existe, se elige; si no, se marca. */
async function applyTyped() {
  const value = parseTypedDate(typed.value, { withTime: props.withTime, range: props.range })
  isTypedInvalid.value = !value
  if (!value) return
  emit('update:modelValue', value)
  viewDate.value = startOfMonth(parseIsoDay(value))
  if (!props.withTime) closeAndRefocus()
  else {
    await nextTick()
    scrollTimeIntoView()
  }
}

function clear() {
  emit('update:modelValue', '')
  closePanel()
}

function pad(n: number): string {
  return String(n).padStart(2, '0')
}

function scrollTimeIntoView() {
  timeColumns.value?.scrollSelectedIntoView()
}

function onTriggerKeydown(e: KeyboardEvent) {
  if (props.readonly) return
  if (e.key === 'Escape') {
    if (!open.value) return
    // Dentro de un BaseModal, Escape cierra el calendario y no el modal.
    e.stopPropagation()
    closePanel()
  } else if ((e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') && !open.value) {
    e.preventDefault()
    toggle()
  }
}

function formatDisplay(iso: string): string {
  if (props.range) {
    const [from, to] = iso.split('/')
    // Con rangos rápidos, corto («1 ene – 30 nov 2026»): va junto a su nombre.
    if (props.presets?.length && to) return formatShortRange(from, to)
    if (!to || from === to) return formatDay(parseIsoDay(from))
    return `${formatDay(parseIsoDay(from))} – ${formatDay(parseIsoDay(to))}`
  }
  const day = formatDay(parseIsoDay(iso))
  const time = iso.split('T')[1]
  return props.withTime && time ? `${day} ${time}` : day
}
</script>
