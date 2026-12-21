<template>
  <Story title="Componentes base/BaseColorPicker" group="base" icon="carbon:color-palette">
    <Variant title="Playground">
      <template #default>
        <BaseColorPicker
          v-model="state.color"
          label="Color"
          :allow-empty="state.allowEmpty"
          :empty-label="state.emptyLabel"
        />
        <p class="text-sm text-muted">Valor: {{ state.color ?? '(sin color)' }}</p>
      </template>

      <template #controls>
        <HstCheckbox v-model="state.allowEmpty" title="Permite sin color" />
        <HstText v-model="state.emptyLabel" title="Texto de sin color" />
      </template>
    </Variant>

    <Variant title="Paleta propia">
      <BaseColorPicker v-model="state.brand" :palette="BRAND" :allow-empty="false" label="Marca" />
    </Variant>

    <Variant title="Color de fuera de la paleta">
      <BaseColorPicker v-model="state.custom" label="Color" />
    </Variant>
  </Story>
</template>

<script setup lang="ts">
import { reactive } from 'vue'
import BaseColorPicker from './base-color-picker.vue'
import type { ColorOption } from './palette'

const BRAND: ColorOption[] = [
  { hex: '#3b5bb5', name: 'Primario' },
  { hex: '#37936a', name: 'Éxito' },
  { hex: '#cc8a2f', name: 'Aviso' },
]

const state = reactive({
  color: '#6d28d9' as string | null,
  brand: '#3b5bb5' as string | null,
  custom: '#123456' as string | null,
  allowEmpty: true,
  emptyLabel: 'Automático',
})
</script>
