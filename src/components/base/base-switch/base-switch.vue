<template>
  <label
    :class="[
      'base-switch',
      `base-switch--${size}`,
      { 'base-switch--label': $slots.default, 'base-switch--disabled': disabled },
    ]"
  >
    <span class="control">
      <input
        type="checkbox"
        class="input"
        role="switch"
        :checked="modelValue"
        :disabled="disabled"
        v-bind="$attrs"
        @change="emit('update:modelValue', ($event.target as HTMLInputElement).checked)"
      />
      <span class="track">
        <span class="thumb" />
      </span>
    </span>
    <span v-if="$slots.default" class="text"><slot /></span>
  </label>
</template>

<script setup lang="ts">
import './base-switch.css'
defineOptions({ inheritAttrs: false })

withDefaults(
  defineProps<{
    modelValue?: boolean
    disabled?: boolean
    /**
     * `sm`: más pequeño, para listas largas de interruptores (permisos, la
     * columna de una tabla) donde el de 36 px pesa más que el texto al que
     * acompaña.
     */
    size?: 'sm' | 'md'
  }>(),
  { size: 'md' }
)

const emit = defineEmits<{ 'update:modelValue': [value: boolean] }>()
</script>
