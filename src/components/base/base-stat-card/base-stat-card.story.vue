<template>
  <Story title="Componentes base/BaseStatCard" group="base" icon="carbon:dashboard">
    <Variant title="Playground">
      <template #default>
        <div style="max-width: 280px">
          <BaseStatCard
            :label="state.label"
            :value="state.value"
            :detail="state.detail"
            :icon="state.withIcon ? ShoppingCart : undefined"
            :tone="state.tone"
            :alert="state.alert || undefined"
            :trend="state.withTrend ? TREND : null"
            :compact="state.compact"
            :size="state.size"
          />
        </div>
      </template>

      <template #controls>
        <HstText v-model="state.label" title="Etiqueta" />
        <HstText v-model="state.value" title="Valor" />
        <HstText v-model="state.detail" title="Detalle" />
        <HstCheckbox v-model="state.withIcon" title="Con icono" />
        <HstSelect v-model="state.tone" title="Tono" :options="TONES" />
        <HstSelect
          v-model="state.alert"
          title="Alerta"
          :options="[
            { label: '(ninguna)', value: '' },
            { label: 'warning', value: 'warning' },
            { label: 'danger', value: 'danger' },
          ]"
        />
        <HstCheckbox v-model="state.withTrend" title="Con tendencia" />
        <HstCheckbox v-model="state.compact" title="Compacta" />
        <HstSelect v-model="state.size" title="Tamaño" :options="['lg', 'md']" />
      </template>
    </Variant>

    <Variant title="Rejilla">
      <div class="stat-grid stat-grid--4">
        <BaseStatCard
          label="Ventas del mes"
          value="12.480 €"
          :icon="Euro"
          tone="teal"
          :trend="TREND"
        />
        <BaseStatCard
          label="Pedidos abiertos"
          :value="18"
          :icon="ShoppingCart"
          detail="3 sin enviar"
        />
        <BaseStatCard
          label="Devoluciones"
          :value="4"
          :icon="Undo2"
          tone="danger"
          alert="danger"
          detail="2 vencidas"
        />
        <BaseStatCard
          label="Próxima entrega"
          value="Mañana, 10:00"
          :icon="Truck"
          tone="blue"
          size="md"
        />
      </div>
    </Variant>

    <Variant title="Compactas">
      <div class="stat-grid stat-grid--compact">
        <BaseStatCard label="Abiertos" :value="12" compact />
        <BaseStatCard label="Ganados" :value="5" tone="success" compact />
        <BaseStatCard label="Perdidos" :value="2" tone="danger" compact />
      </div>
    </Variant>
  </Story>
</template>

<script setup lang="ts">
import { reactive } from 'vue'
import { Euro, ShoppingCart, Truck, Undo2 } from 'lucide-vue-next'
import BaseStatCard, { type StatTone, type StatTrend } from './base-stat-card.vue'

const TONES: StatTone[] = [
  'indigo',
  'blue',
  'violet',
  'teal',
  'success',
  'warning',
  'danger',
  'muted',
]

const TREND: StatTrend = { direction: 'up', text: '8 % más que el mes pasado', tone: 'better' }

const state = reactive<{
  label: string
  value: string
  detail: string
  withIcon: boolean
  tone: StatTone
  alert: '' | 'warning' | 'danger'
  withTrend: boolean
  compact: boolean
  size: 'md' | 'lg'
}>({
  label: 'Pedidos abiertos',
  value: '18',
  detail: '3 sin enviar',
  withIcon: true,
  tone: 'indigo',
  alert: '',
  withTrend: false,
  compact: false,
  size: 'lg',
})
</script>
