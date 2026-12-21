<template>
  <Story title="Componentes base/BaseRadioGroup" group="base" icon="carbon:radio-button-checked">
    <Variant title="Playground">
      <template #default>
        <BaseRadioGroup
          v-model="state.value"
          :options="OPTIONS"
          :label="state.label"
          :disabled="state.disabled"
        />
        <p class="text-sm text-muted">Valor: {{ state.value ?? '(ninguno)' }}</p>
      </template>

      <template #controls>
        <HstText v-model="state.label" title="Leyenda" />
        <HstCheckbox v-model="state.disabled" title="Disabled" />
      </template>
    </Variant>

    <Variant title="Sin elegir">
      <BaseRadioGroup v-model="state.empty" :options="OPTIONS" label="Al importar" />
    </Variant>
  </Story>
</template>

<script setup lang="ts">
import { reactive } from 'vue'
import BaseRadioGroup from './base-radio-group.vue'

const OPTIONS = [
  { value: 'upsert', label: 'Crear y actualizar', hint: 'Lo que ya existe se actualiza.' },
  { value: 'create', label: 'Solo crear', hint: 'Lo que ya existe se salta.' },
  { value: 'replace', label: 'Reemplazar todo', hint: 'Se borra lo que hay antes de importar.' },
]

const state = reactive({
  value: 'upsert' as string | null,
  empty: null as string | null,
  label: 'Al importar',
  disabled: false,
})
</script>
