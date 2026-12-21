<template>
  <div class="base-field">
    <label v-if="label" :id="labelId" class="label" :for="fieldId">
      <LabelLink :to="to">{{ label }}</LabelLink>
      <span v-if="required" class="required">*</span>
    </label>
    <slot />
    <span v-if="error" class="error">{{ error }}</span>
    <span v-else-if="hint" class="hint">{{ hint }}</span>
  </div>
</template>

<script setup lang="ts">
import './base-field.css'
import { computed, provide, useId } from 'vue'
import LabelLink from '../label-link/label-link.vue'
import { BASE_FIELD_LABEL } from './base-field'

const props = defineProps<{
  label?: string
  hint?: string
  error?: string
  required?: boolean
  /**
   * La sección de la que sale este dato: «Marca» lleva al catálogo de marcas.
   * Sin esto la etiqueta se pinta tal cual, que es lo que le pasa a la mayoría:
   * un nombre o un teléfono no salen de ninguna parte.
   */
  to?: string | null
}>()

// Asocia el <label> con el control del slot: genera un id y lo comparte por
// inject. Los controles base (BaseInput/BaseSelect/BaseDatePicker) lo adoptan,
// así el `for`/`id` queda enlazado sin tocar cada formulario.
const fieldId = useId()
provide('baseFieldId', fieldId)

// El `<label for>` no le llega a un control que no sea nativo: BaseSelect apunta
// a un select oculto y lo que se enfoca es su botón. Le pasamos el id de la
// etiqueta (para su `aria-labelledby`) y si el campo es obligatorio (para su
// `aria-required`), así el lector dice «Cliente, combobox, obligatorio».
const labelId = `${fieldId}-label`
provide(
  BASE_FIELD_LABEL,
  computed(() => ({ id: props.label ? labelId : undefined, isRequired: !!props.required }))
)
</script>
