<template>
  <Story title="Componentes base/BaseSkeleton" group="base" icon="carbon:loading">
    <Variant title="Playground">
      <template #default>
        <BaseSkeleton
          :variant="state.variant"
          :preset="state.preset || undefined"
          :lines="state.lines"
          :rows="state.rows"
          :width="state.width || undefined"
        />
      </template>

      <template #controls>
        <HstSelect
          v-model="state.preset"
          title="Preset"
          :options="[
            { label: '(ninguno)', value: '' },
            { label: 'Ficha', value: 'detail' },
            { label: 'Métricas', value: 'kpis' },
            { label: 'Lista', value: 'list' },
          ]"
        />
        <HstSelect
          v-model="state.variant"
          title="Variante (átomo)"
          :options="['text', 'title', 'circle', 'rect']"
        />
        <HstNumber v-model="state.lines" title="Líneas (átomo)" />
        <HstNumber v-model="state.rows" title="Filas (preset)" />
        <HstText v-model="state.width" title="Ancho" />
      </template>
    </Variant>

    <Variant title="Párrafo">
      <BaseSkeleton :lines="4" />
    </Variant>

    <Variant title="Ficha">
      <BaseSkeleton preset="detail" :rows="6" />
    </Variant>

    <Variant title="Métricas">
      <BaseSkeleton preset="kpis" :rows="4" />
    </Variant>

    <Variant title="Lista">
      <BaseSkeleton preset="list" :rows="3" />
    </Variant>
  </Story>
</template>

<script setup lang="ts">
import { reactive } from 'vue'
import BaseSkeleton from './base-skeleton.vue'

const state = reactive<{
  preset: '' | 'detail' | 'kpis' | 'list'
  variant: 'text' | 'title' | 'circle' | 'rect'
  lines: number
  rows: number
  width: string
}>({
  preset: '',
  variant: 'text',
  lines: 1,
  rows: 4,
  width: '240px',
})
</script>
