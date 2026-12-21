<template>
  <Story title="Componentes base/BaseSearchInput" group="base" icon="carbon:search">
    <Variant title="Playground">
      <template #default>
        <BaseSearchInput
          v-model="state.query"
          :placeholder="state.placeholder"
          @search="state.lastSearch = $event"
        />
        <p class="text-sm text-muted">
          Texto: «{{ state.query }}» · Última búsqueda (Intro): «{{ state.lastSearch }}»
        </p>
      </template>

      <template #controls>
        <HstText v-model="state.placeholder" title="Placeholder" />
      </template>
    </Variant>

    <Variant title="Filtrando una lista">
      <div class="story-stack">
        <BaseSearchInput v-model="state.filter" placeholder="Buscar fruta" />
        <ul class="text-sm">
          <li v-for="fruit in filtered" :key="fruit">{{ fruit }}</li>
        </ul>
      </div>
    </Variant>
  </Story>
</template>

<script setup lang="ts">
import { computed, reactive } from 'vue'
import BaseSearchInput from './base-search-input.vue'

const FRUITS = ['Manzana', 'Pera', 'Plátano', 'Naranja', 'Melocotón']

const state = reactive({
  query: '',
  placeholder: 'Buscar contactos…',
  lastSearch: '',
  filter: '',
})

const filtered = computed(() =>
  FRUITS.filter((f) => f.toLowerCase().includes(state.filter.toLowerCase()))
)
</script>
