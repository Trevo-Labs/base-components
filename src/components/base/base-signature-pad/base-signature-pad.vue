<template>
  <div ref="wrap" class="base-signature-pad">
    <canvas
      ref="canvas"
      class="canvas"
      @pointerdown="onDown"
      @pointermove="onMove"
      @pointerup="onUp"
      @pointercancel="onUp"
      @pointerleave="onUp"
    />
    <p v-if="!hasContent" class="hint">
      <Signature :size="26" aria-hidden="true" />
      <span>{{ hint }}</span>
    </p>
    <span class="baseline">
      <X :size="13" aria-hidden="true" />
      {{ baselineLabel }}
    </span>
  </div>
</template>

<script setup lang="ts">
import './base-signature-pad.css'
import { onMounted, onBeforeUnmount, ref, useTemplateRef } from 'vue'
import { Signature, X } from 'lucide-vue-next'

/**
 * Donde alguien firma, en pantalla: con el dedo en una tablet o con el ratón.
 * El trazo sale como PNG (`toDataURL`) y se borra con `clear`, los dos por `ref`.
 *
 * **No puede ser el único camino**: quien no pueda dibujar con el ratón o el
 * dedo necesita otra salida (p. ej. «no puede firmar», con motivo). Eso lo pone
 * la pantalla que lo usa.
 */
withDefaults(
  defineProps<{
    /** La pista del lienzo vacío. */
    hint?: string
    /** El texto bajo la línea de la firma. */
    baselineLabel?: string
  }>(),
  { hint: 'Firma aquí', baselineLabel: 'firma' }
)

const emit = defineEmits<{
  /** Si hay algo dibujado. Lo escucha el botón de enviar. */
  change: [hasContent: boolean]
}>()

const canvasRef = useTemplateRef<HTMLCanvasElement>('canvas')
const wrapRef = useTemplateRef<HTMLDivElement>('wrap')
let ctx: CanvasRenderingContext2D | null = null
let drawing = false
const hasContent = ref(false)

function strokeColor(): string {
  const canvas = canvasRef.value
  if (!canvas) return '#000000'
  return getComputedStyle(canvas).getPropertyValue('--color-text').trim() || '#000000'
}

/**
 * Ajusta el lienzo al tamaño real y a la densidad de la pantalla.
 *
 * El trazo se conserva: sin esto, abrir el teclado en una tablet —o girarla—
 * borraría lo que el cliente acaba de firmar.
 */
function resize() {
  const canvas = canvasRef.value
  const wrap = wrapRef.value
  if (!canvas || !wrap) return

  const previous = hasContent.value ? canvas.toDataURL() : null

  const dpr = window.devicePixelRatio || 1
  const rect = wrap.getBoundingClientRect()
  canvas.width = rect.width * dpr
  canvas.height = rect.height * dpr
  canvas.style.width = `${rect.width}px`
  canvas.style.height = `${rect.height}px`

  ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.scale(dpr, dpr)
  ctx.lineWidth = 2.5
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.strokeStyle = strokeColor()

  if (previous) {
    const image = new Image()
    image.onload = () => ctx?.drawImage(image, 0, 0, rect.width, rect.height)
    image.src = previous
  }
}

function pointerPos(event: PointerEvent) {
  const rect = canvasRef.value?.getBoundingClientRect() ?? new DOMRect()
  return { x: event.clientX - rect.left, y: event.clientY - rect.top }
}

function onDown(event: PointerEvent) {
  if (!ctx) return
  drawing = true
  canvasRef.value?.setPointerCapture(event.pointerId)
  const { x, y } = pointerPos(event)
  ctx.beginPath()
  ctx.moveTo(x, y)
}

function onMove(event: PointerEvent) {
  if (!drawing || !ctx) return
  const { x, y } = pointerPos(event)
  ctx.lineTo(x, y)
  ctx.stroke()
  if (!hasContent.value) {
    hasContent.value = true
    emit('change', true)
  }
}

function onUp() {
  drawing = false
}

function clear() {
  const canvas = canvasRef.value
  if (!canvas || !ctx) return
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  hasContent.value = false
  emit('change', false)
}

/** El trazo como data URI PNG, listo para enviar o guardar. */
function toDataURL(): string {
  return canvasRef.value?.toDataURL('image/png') ?? ''
}

defineExpose({ clear, toDataURL })

onMounted(() => {
  resize()
  window.addEventListener('resize', resize)
})
onBeforeUnmount(() => window.removeEventListener('resize', resize))
</script>
