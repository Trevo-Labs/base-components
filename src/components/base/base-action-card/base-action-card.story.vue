<template>
  <Story title="Componentes base/BaseActionCard" group="base" icon="carbon:card">
    <Variant title="Playground">
      <template #default>
        <div style="max-width: 360px">
          <BaseActionCard
            :title="state.title"
            :description="state.description"
            :icon="Package"
            :tone="state.tone"
            :muted="state.muted"
          >
            Incluido en tu plan.
            <template #actions>
              <BaseButton size="sm" variant="secondary">Configurar</BaseButton>
            </template>
          </BaseActionCard>
        </div>
      </template>

      <template #controls>
        <HstText v-model="state.title" title="Título" />
        <HstText v-model="state.description" title="Descripción" />
        <HstSelect v-model="state.tone" title="Tono" :options="TONES" />
        <HstCheckbox v-model="state.muted" title="Apagada" />
      </template>
    </Variant>

    <Variant title="Rejilla de módulos">
      <div class="stat-grid">
        <BaseActionCard
          title="Inventario"
          description="Stock y almacenes"
          :icon="Boxes"
          tone="teal"
        >
          <template #actions>
            <BaseButton size="sm" variant="secondary">Abrir</BaseButton>
          </template>
        </BaseActionCard>
        <BaseActionCard
          title="Reservas"
          description="Agenda y citas"
          :icon="Calendar"
          tone="violet"
        >
          <template #actions>
            <BaseButton size="sm" variant="secondary">Abrir</BaseButton>
          </template>
        </BaseActionCard>
        <BaseActionCard title="Tienda" description="No contratado" :icon="Package" muted>
          <template #actions>
            <BaseButton size="sm">Contratar</BaseButton>
          </template>
        </BaseActionCard>
      </div>
    </Variant>
  </Story>
</template>

<script setup lang="ts">
import { reactive } from 'vue'
import { Boxes, Calendar, Package } from 'lucide-vue-next'
import BaseActionCard, { type ActionCardTone } from './base-action-card.vue'
import BaseButton from '../base-button/base-button.vue'

const TONES: ActionCardTone[] = [
  'indigo',
  'blue',
  'violet',
  'teal',
  'success',
  'warning',
  'danger',
  'muted',
]

const state = reactive<{
  title: string
  description: string
  tone: ActionCardTone
  muted: boolean
}>({
  title: 'Facturación',
  description: 'Emite y cobra facturas',
  tone: 'indigo',
  muted: false,
})
</script>
