<template>
  <Story title="Componentes base/BaseSteps" group="base" icon="carbon:flow">
    <Variant title="Playground">
      <template #default>
        <BaseSteps
          :steps="STEPS"
          :current="state.current"
          :orientation="state.orientation"
          :navigable="state.navigable"
          :compact="state.compact"
          label="Pasos del alta"
          @select="state.current = $event"
        />
      </template>

      <template #controls>
        <HstSelect v-model="state.current" title="Paso actual" :options="STEPS.map((s) => s.key)" />
        <HstSelect
          v-model="state.orientation"
          title="Orientación"
          :options="['horizontal', 'vertical']"
        />
        <HstCheckbox v-model="state.navigable" title="Navegable" />
        <HstCheckbox v-model="state.compact" title="Compacto" />
      </template>
    </Variant>

    <Variant title="Vertical con detalle">
      <BaseSteps :steps="STEPS" current="file" orientation="vertical" navigable />
    </Variant>
  </Story>
</template>

<script setup lang="ts">
import { reactive } from 'vue'
import BaseSteps, { type Step } from './base-steps.vue'

const STEPS: Step[] = [
  { key: 'type', label: 'Qué importas', detail: 'Clientes' },
  { key: 'file', label: 'El archivo', detail: 'clientes.csv' },
  { key: 'columns', label: 'Las columnas' },
  { key: 'review', label: 'Revisar' },
]

const state = reactive<{
  current: string
  orientation: 'horizontal' | 'vertical'
  navigable: boolean
  compact: boolean
}>({
  current: 'columns',
  orientation: 'horizontal',
  navigable: true,
  compact: false,
})
</script>
