<template>
  <fieldset class="base-radio-group" :disabled="disabled">
    <legend v-if="label" class="legend">{{ label }}</legend>
    <label
      v-for="option in options"
      :key="String(option.value)"
      :class="['option', { 'option--selected': option.value === modelValue }]"
    >
      <input
        type="radio"
        class="input"
        :name="groupName"
        :value="option.value"
        :checked="option.value === modelValue"
        @change="emit('update:modelValue', option.value)"
      />
      <span class="text">
        <span class="label">{{ option.label }}</span>
        <span v-if="option.hint" class="hint">{{ option.hint }}</span>
      </span>
    </label>
  </fieldset>
</template>

<script setup lang="ts" generic="T extends string | number">
import './base-radio-group.css'
import { computed, useId } from 'vue'

/**
 * Elegir una entre pocas opciones que necesitan explicarse (una línea debajo
 * de cada una): qué hacer al importar, cómo se factura algo. Si no necesitan
 * explicación y caben en una fila, es `BaseSegmented`.
 * Cada opción es una fila con borde; la elegida, con el borde primario.
 */
const props = withDefaults(
  defineProps<{
    modelValue: T | null
    options: { value: T; label: string; hint?: string }[]
    /** El `name` de los radios; si no se da, uno propio. */
    name?: string
    label?: string
    disabled?: boolean
  }>(),
  { name: undefined, label: undefined, disabled: false }
)

const emit = defineEmits<{ 'update:modelValue': [value: T] }>()

const ownName = useId()
const groupName = computed(() => props.name ?? ownName)
</script>
