<template>
  <Story title="Componentes base/BaseLinkList" group="base" icon="carbon:list">
    <Variant title="Playground">
      <template #default>
        <div style="max-width: 520px">
          <BaseLinkList :items="ITEMS" :max="state.max || undefined" :size="state.size">
            <template v-if="state.withAction" #action="{ item }">
              <BaseButton size="sm" variant="secondary" :disabled="item.muted">
                Confirmar
              </BaseButton>
            </template>
          </BaseLinkList>
        </div>
      </template>

      <template #controls>
        <HstNumber v-model="state.max" title="Máximo (0 = todas)" />
        <HstSelect v-model="state.size" title="Tamaño" :options="['md', 'sm']" />
        <HstCheckbox v-model="state.withAction" title="Con acción" />
      </template>
    </Variant>
  </Story>
</template>

<script setup lang="ts">
import { reactive } from 'vue'
import BaseLinkList, { type LinkListItem } from './base-link-list.vue'
import BaseButton from '../base-button/base-button.vue'

const ITEMS: LinkListItem[] = [
  {
    key: '1',
    to: '/citas/1',
    lead: '09:00',
    title: 'Revisión anual',
    subtitle: 'Calle Mayor 12',
    badges: [{ label: 'Por confirmar', variant: 'warning' }],
  },
  {
    key: '2',
    to: '/citas/2',
    lead: '11:30',
    title: 'Primera visita',
    subtitle: 'Avenida del Puerto 3',
  },
  {
    key: '3',
    to: '/citas/3',
    lead: 'Ayer',
    leadTone: 'danger',
    title: 'Entrega pendiente',
    subtitle: 'Plaza Nueva 7',
    badges: [{ label: 'Atrasada', variant: 'danger' }],
  },
  { key: '4', to: '/citas/4', lead: '08:15', title: 'Cita cancelada', muted: true },
]

const state = reactive<{ max: number; size: 'sm' | 'md'; withAction: boolean }>({
  max: 0,
  size: 'md',
  withAction: true,
})
</script>
