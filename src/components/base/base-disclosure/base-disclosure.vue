<template>
  <div :class="['base-disclosure', `base-disclosure--${variant}`]">
    <button
      type="button"
      class="toggle"
      :aria-expanded="isOpen"
      :aria-controls="id"
      @click="toggle"
    >
      <ChevronRight
        :size="variant === 'title' ? 18 : 16"
        :class="['chevron', { 'chevron--open': isOpen }]"
        aria-hidden="true"
      />
      <slot name="summary">{{ label }}</slot>
    </button>
    <BaseCollapse :id="id" :open="isOpen">
      <div class="body">
        <slot />
      </div>
    </BaseCollapse>
  </div>
</template>

<script setup lang="ts">
import './base-disclosure.css'
import { ref, useId, watch } from 'vue'
import { ChevronRight } from 'lucide-vue-next'
import BaseCollapse from '../base-collapse/base-collapse.vue'

/**
 * Un botón que pliega y despliega lo de debajo, con la altura animada: lo que
 * antes era un `<details>` («Ver la explicación», «Más opciones», «Hechos (3)»).
 * El `<details>` nativo abre y cierra de golpe y no se deja animar; este sí, y
 * lleva su `aria-expanded`.
 *
 * - `link`: texto en primario, para «ver más» dentro de una caja.
 * - `muted`: texto apagado, para lo que está de más (lo hecho, lo de después).
 * - `title`: con cuerpo de título de sección, para plegar una sección entera.
 */
const props = withDefaults(
  defineProps<{
    label?: string
    /** Abierto al empezar; con `v-model:open`, controlado desde fuera. */
    open?: boolean
    variant?: 'link' | 'muted' | 'title'
  }>(),
  { label: '', open: false, variant: 'link' }
)

const emit = defineEmits<{ 'update:open': [value: boolean] }>()

const id = useId()
const isOpen = ref(props.open)
watch(
  () => props.open,
  (value) => (isOpen.value = value)
)

function toggle() {
  isOpen.value = !isOpen.value
  emit('update:open', isOpen.value)
}
</script>
