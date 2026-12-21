<template>
  <div class="base-color-picker">
    <!-- `display: contents`: los radios y el botón del color libre van en la
         misma fila, pero el libre no es un radio (abre un panel). -->
    <div class="group" role="radiogroup" :aria-label="label">
      <button
        v-for="option in palette"
        :key="option.hex"
        type="button"
        role="radio"
        :class="['swatch', { 'swatch--active': modelValue === option.hex }]"
        :style="{ '--swatch': option.hex }"
        :aria-checked="modelValue === option.hex"
        :aria-label="option.name"
        :title="option.name"
        @click="emit('update:modelValue', option.hex)"
      />

      <!-- Sin color: una opción legítima cuando la app deriva uno por su
           cuenta («Automático»). Con `allowEmpty` a false no sale. -->
      <button
        v-if="allowEmpty"
        type="button"
        role="radio"
        :class="['empty', { 'empty--active': !modelValue }]"
        :aria-checked="!modelValue"
        @click="emit('update:modelValue', null)"
      >
        {{ emptyLabel }}
      </button>
    </div>

    <!-- Cualquier otro color. Si el elegido no es de la paleta, esta muestra lo
         enseña y lleva el anillo. -->
    <button
      ref="customTrigger"
      type="button"
      :class="['swatch', 'custom', { 'swatch--active': isCustom, 'custom--empty': !isCustom }]"
      :style="isCustom && modelValue ? { '--swatch': modelValue } : undefined"
      :aria-label="customName"
      :title="customName"
      aria-haspopup="dialog"
      :aria-expanded="isOpen"
      @click="toggle"
    />

    <Teleport to="body">
      <Transition name="color-pop">
        <div
          v-if="isOpen"
          ref="panel"
          class="base-color-picker-panel"
          role="dialog"
          :aria-label="otherLabel"
          :style="panelStyle"
          @keydown.esc.stop.prevent="closeAndRefocus"
        >
          <ColorSpectrum
            :model-value="modelValue"
            :initial-color="palette[0]?.hex"
            @update:model-value="emit('update:modelValue', $event)"
          />
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import './base-color-picker.css'
import { computed, nextTick, onBeforeUnmount, ref, useTemplateRef } from 'vue'
import ColorSpectrum from '../internal/color-spectrum/color-spectrum.vue'
import { DEFAULT_PALETTE, type ColorOption } from './palette'

/**
 * Elegir un color: una paleta corta a la vista, «sin color» si la app sabe
 * derivar uno, y cualquier otro en un selector libre (cuadrado, tono y
 * hexadecimal).
 */
const props = withDefaults(
  defineProps<{
    modelValue?: string | null
    /** Nombre del grupo para lectores de pantalla («Color del técnico»). */
    label?: string
    palette?: ColorOption[]
    /** Ofrece la opción «sin color», que emite `null`. */
    allowEmpty?: boolean
    emptyLabel?: string
    otherLabel?: string
  }>(),
  {
    modelValue: null,
    label: undefined,
    palette: () => DEFAULT_PALETTE,
    allowEmpty: true,
    emptyLabel: 'Automático',
    otherLabel: 'Otro color',
  }
)

const emit = defineEmits<{ 'update:modelValue': [value: string | null] }>()

/** Un color que no es de la paleta: lo marca la muestra del color libre. */
const isCustom = computed(
  () => !!props.modelValue && !props.palette.some((o) => o.hex === props.modelValue)
)
const customName = computed(() =>
  isCustom.value ? `${props.otherLabel}: ${props.modelValue}` : props.otherLabel
)

// ── El panel del color libre ───────────────────────────────────────────────
// No usa `useFloatingPanel`: aquí el clic de fuera se escucha en `pointerdown`.
// Soltar un arrastre del cuadrado fuera del panel daría un click fuera y lo
// cerraría a medio elegir.

const customTrigger = useTemplateRef<HTMLElement>('customTrigger')
const panel = useTemplateRef<HTMLElement>('panel')
const isOpen = ref(false)
const panelStyle = ref<Record<string, string>>({})

const GAP = 4
const VIEWPORT_MARGIN = 8

async function toggle() {
  if (isOpen.value) return close()
  panelStyle.value = { left: '0px', top: '0px' }
  isOpen.value = true
  await nextTick()
  place()
  // Va teleportado y fijo: si la página o el modal hacen scroll, se recoloca.
  window.addEventListener('scroll', place, true)
  window.addEventListener('resize', close)
  document.addEventListener('pointerdown', onPointerDownOutside, true)
  panel.value?.querySelector<HTMLElement>('[tabindex="0"]')?.focus({ preventScroll: true })
}

function close() {
  if (!isOpen.value) return
  isOpen.value = false
  window.removeEventListener('scroll', place, true)
  window.removeEventListener('resize', close)
  document.removeEventListener('pointerdown', onPointerDownOutside, true)
}

function closeAndRefocus() {
  close()
  customTrigger.value?.focus()
}

/** Debajo de la muestra, o encima si no cabe; siempre dentro de la ventana. */
function place() {
  const trigger = customTrigger.value
  const el = panel.value
  if (!trigger || !el) return
  const r = trigger.getBoundingClientRect()
  const w = el.offsetWidth
  const h = el.offsetHeight
  const vw = document.documentElement.clientWidth || window.innerWidth
  const vh = window.innerHeight
  const left = Math.max(VIEWPORT_MARGIN, Math.min(r.left, vw - w - VIEWPORT_MARGIN))
  const fitsBelow = r.bottom + GAP + h <= vh - VIEWPORT_MARGIN
  const top = fitsBelow
    ? r.bottom + GAP
    : Math.max(VIEWPORT_MARGIN, Math.min(r.top - GAP - h, vh - h - VIEWPORT_MARGIN))
  panelStyle.value = { left: `${left}px`, top: `${top}px` }
}

function onPointerDownOutside(e: PointerEvent) {
  const target = e.target
  if (!(target instanceof Node)) return
  if (panel.value?.contains(target) || customTrigger.value?.contains(target)) return
  close()
}

onBeforeUnmount(close)
</script>
