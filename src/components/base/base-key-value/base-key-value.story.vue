<template>
  <Story title="Componentes base/BaseKeyValue" group="base" icon="carbon:list-boxes">
    <Variant title="Playground">
      <template #default>
        <BaseKeyValue :items="ITEMS" :cols="state.cols" :size="state.size">
          <template #value-status>
            <BaseBadge variant="success" dot>Activo</BaseBadge>
          </template>
        </BaseKeyValue>
      </template>

      <template #controls>
        <HstSelect v-model="state.cols" title="Columnas" :options="[1, 2, 3]" />
        <HstSelect v-model="state.size" title="Tamaño" :options="['md', 'sm']" />
      </template>
    </Variant>
  </Story>
</template>

<script setup lang="ts">
import { reactive } from 'vue'
import BaseKeyValue, { type KeyValueItem } from './base-key-value.vue'
import BaseBadge from '../base-badge/base-badge.vue'

const ITEMS: KeyValueItem[] = [
  { key: 'name', label: 'Nombre', value: 'Ferretería Sol' },
  { key: 'vat', label: 'CIF', value: 'B12345678', copyable: true, mono: true },
  { key: 'status', label: 'Estado', value: 'activo' },
  { key: 'web', label: 'Web', value: 'ferreteriasol.es', href: 'https://example.com' },
  { key: 'phone', label: 'Teléfono', value: null, empty: 'Sin teléfono' },
  { key: 'category', label: 'Categoría', value: 'Comercio', labelTo: '/categorias' },
  {
    key: 'address',
    label: 'Dirección',
    value: 'Calle Mayor 12, 28013 Madrid',
    wide: true,
    hint: 'La dirección fiscal',
  },
]

const state = reactive<{ cols: 1 | 2 | 3; size: 'sm' | 'md' }>({ cols: 2, size: 'md' })
</script>
