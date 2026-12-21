<template>
  <!-- Elegir una vista entre pocas (Abiertas / Resueltas / Todas): todas a la
       vista y un clic, en vez de un select que las esconde y pide dos. -->
  <div
    ref="strip"
    class="base-segmented scroll-strip"
    :class="[
      `base-segmented--${size}`,
      { 'scroll-strip--more-start': hasMoreStart, 'scroll-strip--more-end': hasMoreEnd },
    ]"
    role="radiogroup"
    :aria-label="label"
    @scroll.passive="measureOverflow"
  >
    <button
      v-for="option in visibleOptions"
      :key="String(option.value)"
      type="button"
      role="radio"
      :aria-checked="option.value === modelValue"
      :class="['option', { 'option--active': option.value === modelValue }]"
      @click="emit('update:modelValue', option.value)"
    >
      <component :is="option.icon" v-if="option.icon" :size="15" aria-hidden="true" />
      {{ option.label }}
      <span v-if="option.count !== undefined" class="count" aria-hidden="true">
        {{ option.count }}
      </span>
    </button>
  </div>
</template>

<script setup lang="ts" generic="T extends string">
import './base-segmented.css'
import { computed, useTemplateRef, type Component } from 'vue'
import { useScrollStrip } from '@/composables/use-scroll-strip'

export interface SegmentedOption<T extends string = string> {
  value: T
  label: string
  icon?: Component
  /** Cuántos hay ahí dentro. `0` se pinta; `undefined` no. */
  count?: number
  hidden?: boolean
}

const props = withDefaults(
  defineProps<{
    options: SegmentedOption<T>[]
    modelValue: T
    size?: 'sm' | 'md'
    /** Nombre del grupo para lectores de pantalla («Vista»). */
    label?: string
  }>(),
  { size: 'md', label: undefined }
)

const emit = defineEmits<{ 'update:modelValue': [value: T] }>()

const visibleOptions = computed(() => props.options.filter((o) => !o.hidden))

// En una cabecera con pocos píxeles la tira se desliza, no se parte: la activa
// se trae a la vista y el borde por el que queda algo se difumina.
const { hasMoreStart, hasMoreEnd, measureOverflow } = useScrollStrip(
  useTemplateRef<HTMLElement>('strip'),
  '.option--active',
  [
    () => props.modelValue,
    () => visibleOptions.value.map((o) => `${o.value} ${o.label} ${o.count}`).join('|'),
  ]
)
</script>
