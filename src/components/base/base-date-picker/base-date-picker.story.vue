<template>
  <Story title="Componentes base/BaseDatePicker" group="base" icon="carbon:calendar">
    <Variant title="Playground">
      <template #default>
        <BaseDatePicker
          v-model="state.value"
          :with-time="state.withTime"
          :disabled="state.disabled"
          :readonly="state.readonly"
          :error="state.error"
        />
        <p class="text-sm text-muted">Valor: {{ state.value || '(vacío)' }}</p>
      </template>

      <template #controls>
        <HstCheckbox v-model="state.withTime" title="Con hora" />
        <HstCheckbox v-model="state.disabled" title="Disabled" />
        <HstCheckbox v-model="state.readonly" title="Readonly" />
        <HstCheckbox v-model="state.error" title="Error" />
      </template>
    </Variant>

    <Variant title="Solo fecha">
      <BaseDatePicker v-model="state.fecha" />
    </Variant>

    <Variant title="Fecha y hora">
      <BaseDatePicker v-model="state.fechaHora" with-time />
    </Variant>

    <Variant title="Rango">
      <BaseDatePicker v-model="state.rango" range />
      <p class="text-sm text-muted">Valor: {{ state.rango || '(vacío)' }}</p>
    </Variant>

    <Variant title="Periodo con rangos rápidos y flechas">
      <BaseDatePicker
        :model-value="periodValue"
        range
        arrows
        :presets="PRESETS"
        :active-preset="state.preset"
        @preset="state.preset = $event"
        @update:model-value="onPeriodChange"
        @previous="state.shift -= 1"
        @next="state.shift += 1"
      />
      <p class="text-sm text-muted">
        Quien lo usa calcula las fechas de cada rango rápido y de ‹ ›: aquí, meses.
      </p>
    </Variant>

    <Variant title="Vacío">
      <BaseDatePicker model-value="" />
    </Variant>

    <Variant title="Estados">
      <div class="story-stack">
        <BaseDatePicker model-value="2026-08-01" error />
        <BaseDatePicker model-value="2026-08-01" readonly />
        <BaseDatePicker model-value="2026-08-01" disabled />
      </div>
    </Variant>
  </Story>
</template>

<script setup lang="ts">
import { computed, reactive } from 'vue'
import BaseDatePicker from './base-date-picker.vue'
import { toIsoDay } from './date-utils'

const PRESETS = [
  { value: 'month', label: 'Este mes' },
  { value: 'year', label: 'Este año' },
]

const state = reactive({
  value: '2026-08-01',
  withTime: false,
  disabled: false,
  readonly: false,
  error: false,
  fecha: '2026-08-01',
  fechaHora: '2026-08-01T09:30',
  rango: '2026-08-03/2026-08-14',
  preset: 'month' as string | undefined,
  shift: 0,
  custom: '',
})

// Un ejemplo de cálculo de periodo: el mes (o el año) actual, desplazado con ‹ ›.
const periodValue = computed(() => {
  if (!state.preset) return state.custom
  const now = new Date()
  if (state.preset === 'year') {
    const y = now.getFullYear() + state.shift
    return `${y}-01-01/${y}-12-31`
  }
  const first = new Date(now.getFullYear(), now.getMonth() + state.shift, 1)
  const last = new Date(first.getFullYear(), first.getMonth() + 1, 0)
  return `${toIsoDay(first)}/${toIsoDay(last)}`
})

function onPeriodChange(value: string) {
  state.preset = undefined
  state.custom = value
}
</script>
