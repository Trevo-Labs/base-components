<template>
  <Story title="Componentes base/BaseSegmented" group="base" icon="carbon:switcher">
    <Variant title="Playground">
      <template #default>
        <BaseSegmented v-model="state.value" :options="OPTIONS" :size="state.size" label="Vista" />
        <p class="text-sm text-muted">Valor: {{ state.value }}</p>
      </template>

      <template #controls>
        <HstSelect v-model="state.size" title="Tamaño" :options="['md', 'sm']" />
      </template>
    </Variant>

    <Variant title="Con iconos">
      <BaseSegmented v-model="state.layout" :options="LAYOUTS" size="sm" label="Diseño" />
    </Variant>

    <Variant title="Estrecho: se desliza">
      <div style="max-width: 220px">
        <BaseSegmented v-model="state.value" :options="OPTIONS" label="Vista" />
      </div>
    </Variant>
  </Story>
</template>

<script setup lang="ts">
import { reactive } from 'vue'
import { LayoutGrid, List } from 'lucide-vue-next'
import BaseSegmented, { type SegmentedOption } from './base-segmented.vue'

const OPTIONS: SegmentedOption[] = [
  { value: 'open', label: 'Abiertas', count: 12 },
  { value: 'resolved', label: 'Resueltas', count: 0 },
  { value: 'all', label: 'Todas' },
]

const LAYOUTS: SegmentedOption[] = [
  { value: 'list', label: 'Lista', icon: List },
  { value: 'grid', label: 'Tarjetas', icon: LayoutGrid },
]

const state = reactive({ value: 'open', size: 'md' as 'md' | 'sm', layout: 'list' })
</script>
