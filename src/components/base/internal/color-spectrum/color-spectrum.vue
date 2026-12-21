<template>
  <!-- El selector de cualquier color: el cuadrado con todos los colores de un
       tono (a lo ancho la saturación, a lo alto el brillo), la barra de tonos
       debajo y el hexadecimal para escribirlo o copiarlo. -->
  <div class="color-spectrum">
    <div
      ref="plane"
      class="plane"
      :style="{ '--hue': hueColor }"
      role="slider"
      tabindex="0"
      aria-label="Saturación y brillo"
      aria-valuemin="0"
      aria-valuemax="100"
      :aria-valuenow="Math.round(hsv.s * 100)"
      :aria-valuetext="hex"
      @pointerdown="startDrag($event, 'plane')"
      @keydown="onPlaneKeydown"
      @keyup="onArrowKeyup"
    >
      <span
        class="handle"
        :style="{ left: `${hsv.s * 100}%`, top: `${(1 - hsv.v) * 100}%`, background: hex }"
      />
    </div>

    <div
      ref="hue"
      class="hue"
      role="slider"
      tabindex="0"
      aria-label="Tono"
      aria-valuemin="0"
      aria-valuemax="360"
      :aria-valuenow="Math.round(hsv.h)"
      @pointerdown="startDrag($event, 'hue')"
      @keydown="onHueKeydown"
      @keyup="onArrowKeyup"
    >
      <span
        class="handle handle--hue"
        :style="{ left: `${(hsv.h / 360) * 100}%`, background: hueColor }"
      />
    </div>

    <div class="foot">
      <span class="swatch" :style="{ background: hex }" aria-hidden="true" />
      <input
        v-model="typed"
        :class="['hex', { 'hex--invalid': isTypedInvalid }]"
        aria-label="Código hexadecimal"
        :aria-invalid="isTypedInvalid || undefined"
        maxlength="7"
        spellcheck="false"
        autocomplete="off"
        @keydown.enter.prevent="applyTyped"
        @blur="applyTyped"
        @input="isTypedInvalid = false"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import './color-spectrum.css'
import { computed, ref, useTemplateRef, watch } from 'vue'
import { hexToHsv, hsvToHex, normalizeHex, type Hsv } from './color'

/**
 * Elegir un color cualquiera, no solo los de la paleta de `BaseColorPicker`.
 *
 * Mientras se arrastra solo cambia lo de dentro del panel; el color se emite al
 * soltar (o al soltar la flecha, o al dar Intro en el hexadecimal). Quien guarda
 * con cada `update:modelValue` haría decenas de peticiones por segundo.
 */
const props = defineProps<{
  /** El color de partida; sin él, `initialColor`. */
  modelValue?: string | null
  initialColor?: string
}>()

const emit = defineEmits<{ 'update:modelValue': [value: string] }>()

const DEFAULT_COLOR = '#1e3a8a'

const hsv = ref<Hsv>(hexToHsv(props.modelValue ?? props.initialColor ?? DEFAULT_COLOR))
const hex = computed(() => hsvToHex(hsv.value))
const hueColor = computed(() => hsvToHex({ h: hsv.value.h, s: 1, v: 1 }))

const typed = ref(hex.value)
const isTypedInvalid = ref(false)

// Lo que llega de fuera (otra muestra de la paleta) mueve el panel. Si es el
// mismo color que ya se ve, no se toca: un gris no tiene tono, y recalcularlo
// devolvería la barra al rojo.
watch(
  () => props.modelValue,
  (value) => {
    lastEmitted = null
    const n = normalizeHex(value)
    if (n && n !== hex.value) hsv.value = hexToHsv(n)
  }
)
watch(hex, (h) => {
  typed.value = h
  isTypedInvalid.value = false
})

// ── Arrastrar ───────────────────────────────────────────────────────────────

const planeEl = useTemplateRef<HTMLElement>('plane')
const hueEl = useTemplateRef<HTMLElement>('hue')

const clamp = (n: number) => Math.min(1, Math.max(0, n))

function moveTo(e: PointerEvent, area: 'plane' | 'hue') {
  const el = area === 'plane' ? planeEl.value : hueEl.value
  if (!el) return
  const r = el.getBoundingClientRect()
  const x = clamp((e.clientX - r.left) / r.width)
  if (area === 'hue') {
    hsv.value = { ...hsv.value, h: x * 360 }
  } else {
    hsv.value = { ...hsv.value, s: x, v: 1 - clamp((e.clientY - r.top) / r.height) }
  }
}

function startDrag(e: PointerEvent, area: 'plane' | 'hue') {
  const el = e.currentTarget
  if (e.button !== 0 || !(el instanceof HTMLElement)) return
  el.focus()
  el.setPointerCapture?.(e.pointerId)
  moveTo(e, area)
  const onMove = (ev: PointerEvent) => moveTo(ev, area)
  const onRelease = () => {
    el.removeEventListener('pointermove', onMove)
    el.removeEventListener('pointerup', onRelease)
    el.removeEventListener('pointercancel', onRelease)
    confirm()
  }
  el.addEventListener('pointermove', onMove)
  el.addEventListener('pointerup', onRelease)
  el.addEventListener('pointercancel', onRelease)
}

// ── Teclado ─────────────────────────────────────────────────────────────────

const ARROWS = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']

function onPlaneKeydown(e: KeyboardEvent) {
  if (!ARROWS.includes(e.key)) return
  e.preventDefault()
  const step = e.shiftKey ? 0.1 : 0.01
  const { s, v } = hsv.value
  if (e.key === 'ArrowLeft') hsv.value = { ...hsv.value, s: clamp(s - step) }
  if (e.key === 'ArrowRight') hsv.value = { ...hsv.value, s: clamp(s + step) }
  if (e.key === 'ArrowUp') hsv.value = { ...hsv.value, v: clamp(v + step) }
  if (e.key === 'ArrowDown') hsv.value = { ...hsv.value, v: clamp(v - step) }
}

function onHueKeydown(e: KeyboardEvent) {
  if (!ARROWS.includes(e.key)) return
  e.preventDefault()
  const step = (e.shiftKey ? 10 : 1) * (e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -1 : 1)
  hsv.value = { ...hsv.value, h: Math.min(360, Math.max(0, hsv.value.h + step)) }
}

/** Al soltar la flecha y no con cada pulsación: mantenerla son muchas. */
function onArrowKeyup(e: KeyboardEvent) {
  if (ARROWS.includes(e.key)) confirm()
}

// ── Escrito ─────────────────────────────────────────────────────────────────

function applyTyped() {
  const n = normalizeHex(typed.value)
  if (!n) {
    isTypedInvalid.value = true
    return
  }
  if (n !== hex.value) hsv.value = hexToHsv(n)
  typed.value = n
  confirm()
}

// Intro y luego el blur del mismo campo confirmarían dos veces el mismo color
// antes de que el padre lo devuelva.
let lastEmitted: string | null = null

function confirm() {
  const current = hex.value
  if (current === normalizeHex(props.modelValue) || current === lastEmitted) return
  lastEmitted = current
  emit('update:modelValue', current)
}
</script>
