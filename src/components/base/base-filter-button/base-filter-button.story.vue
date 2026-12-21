<template>
  <Story title="Componentes base/BaseFilterButton" group="base" icon="carbon:filter">
    <Variant title="Playground">
      <template #default>
        <BaseFilterButton :label="state.label" :active-count="state.activeCount" />
      </template>

      <template #controls>
        <HstText v-model="state.label" title="Etiqueta" />
        <HstNumber v-model="state.activeCount" title="Filtros puestos" />
      </template>
    </Variant>

    <Variant title="Sin y con filtros">
      <div class="story-row">
        <BaseFilterButton label="Filtros" />
        <BaseFilterButton label="Filtros" :active-count="2" />
        <BaseFilterButton label="Columnas" :icon="Columns3" />
      </div>
    </Variant>
  </Story>
</template>

<script setup lang="ts">
import { reactive } from 'vue'
import { Columns3 } from 'lucide-vue-next'
import BaseFilterButton from './base-filter-button.vue'

const state = reactive({ label: 'Filtros', activeCount: 0 })
</script>
