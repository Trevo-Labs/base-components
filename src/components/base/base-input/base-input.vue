<template>
  <BaseDatePicker
    v-if="type === 'date' || type === 'datetime-local'"
    :model-value="modelValue == null ? '' : String(modelValue)"
    :placeholder="placeholder"
    :disabled="disabled"
    :readonly="readonly"
    :with-time="type === 'datetime-local'"
    :error="error"
    v-bind="$attrs"
    @update:model-value="emit('update:modelValue', $event)"
  />
  <div
    v-else-if="type !== 'textarea' && (prefix || suffix || showReveal)"
    class="base-input-affix"
    :class="{
      'base-input-affix--error': error,
      'base-input-affix--readonly': readonly,
      'base-input-affix--disabled': disabled,
    }"
  >
    <span v-if="prefix" class="affix">{{ prefix }}</span>
    <input
      :id="id"
      :type="inputType"
      :value="modelValue"
      :placeholder="placeholder"
      :disabled="disabled"
      :readonly="readonly"
      :required="required"
      class="control"
      v-bind="$attrs"
      @input="onInput"
    />
    <!-- Sufijo: la unidad (meses, %, €) o el ojo de la contraseña. -->
    <span v-if="suffix || showReveal" class="affix">
      <button
        v-if="showReveal"
        type="button"
        class="action"
        :aria-label="isRevealed ? hidePasswordLabel : showPasswordLabel"
        :aria-pressed="isRevealed"
        @click="isRevealed = !isRevealed"
      >
        <component :is="isRevealed ? EyeOff : Eye" :size="18" aria-hidden="true" />
      </button>
      <template v-else>{{ suffix }}</template>
    </span>
  </div>
  <input
    v-else-if="type !== 'textarea'"
    :id="id"
    :type="type"
    :value="modelValue"
    :placeholder="placeholder"
    :disabled="disabled"
    :readonly="readonly"
    :required="required"
    :class="['base-input', { 'base-input--error': error, 'base-input--readonly': readonly }]"
    v-bind="$attrs"
    @input="onInput"
  />
  <textarea
    v-else
    :id="id"
    :value="modelValue"
    :placeholder="placeholder"
    :disabled="disabled"
    :readonly="readonly"
    :required="required"
    :rows="rows"
    :class="[
      'base-input',
      'base-input--textarea',
      { 'base-input--error': error, 'base-input--readonly': readonly },
    ]"
    v-bind="$attrs"
    @input="onInput"
  />
</template>

<script setup lang="ts">
import './base-input.css'
import { computed, inject, ref, useId } from 'vue'
import { Eye, EyeOff } from 'lucide-vue-next'
import BaseDatePicker from '../base-date-picker/base-date-picker.vue'

const props = withDefaults(
  defineProps<{
    modelValue?: string | number
    type?: string
    placeholder?: string
    disabled?: boolean
    readonly?: boolean
    required?: boolean
    error?: boolean
    rows?: number
    /** Afijo gris fijo dentro del input, a la izquierda (ej. '€', '$'). */
    prefix?: string
    /** Afijo gris fijo dentro del input, a la derecha (ej. '%', '€', 'kWh'). */
    suffix?: string
    /** Nombre accesible del ojo de la contraseña cuando está oculta. */
    showPasswordLabel?: string
    /** Nombre accesible del ojo de la contraseña cuando se ve. */
    hidePasswordLabel?: string
  }>(),
  {
    type: 'text',
    rows: 3,
    showPasswordLabel: 'Mostrar contraseña',
    hidePasswordLabel: 'Ocultar contraseña',
  }
)

const emit = defineEmits<{ 'update:modelValue': [value: string | number | undefined] }>()
// Dentro de un BaseField adopta su id para que el <label for> apunte a este input.
const injectedId = inject<string | undefined>('baseFieldId', undefined)
const ownId = useId()
const id = injectedId ?? ownId

const isRevealed = ref(false)

// Toda contraseña lleva ojo: escribirla a ciegas en el móvil es la primera causa
// de «no me deja entrar». Si ya hay sufijo, manda el sufijo.
const showReveal = computed(() => props.type === 'password' && !props.suffix)

const inputType = computed(() => (showReveal.value && isRevealed.value ? 'text' : props.type))

function onInput(event: Event) {
  const value = (event.target as HTMLInputElement | HTMLTextAreaElement).value
  if (props.type === 'number') {
    emit('update:modelValue', value === '' ? undefined : Number(value))
  } else {
    emit('update:modelValue', value)
  }
}
</script>
