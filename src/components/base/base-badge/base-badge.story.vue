<template>
  <Story title="Componentes base/BaseBadge" group="base" icon="carbon:tag">
    <Variant title="Playground">
      <template #default>
        <BaseBadge :variant="state.variant" :dot="state.dot">{{ state.label }}</BaseBadge>
      </template>

      <template #controls>
        <HstText v-model="state.label" title="Texto" />
        <HstSelect v-model="state.variant" title="Variante" :options="VARIANTS" />
        <HstCheckbox v-model="state.dot" title="Punto (estado)" />
      </template>
    </Variant>

    <Variant title="Variantes">
      <div class="story-row">
        <BaseBadge variant="default">Default</BaseBadge>
        <BaseBadge variant="primary">Primary</BaseBadge>
        <BaseBadge variant="success">Activo</BaseBadge>
        <BaseBadge variant="danger">Cancelado</BaseBadge>
        <BaseBadge variant="warning">Pendiente</BaseBadge>
        <BaseBadge variant="info">Nuevo</BaseBadge>
        <BaseBadge variant="muted">Archivado</BaseBadge>
      </div>
    </Variant>

    <Variant title="Estados con punto">
      <div class="story-row">
        <BaseBadge variant="success" dot>Activo</BaseBadge>
        <BaseBadge variant="warning" dot>Pendiente</BaseBadge>
        <BaseBadge variant="danger" dot>Vencido</BaseBadge>
        <BaseBadge variant="info" dot>En curso</BaseBadge>
      </div>
    </Variant>

    <Variant title="Acentos (categorías)">
      <div class="story-row">
        <BaseBadge variant="indigo">Indigo</BaseBadge>
        <BaseBadge variant="blue">Blue</BaseBadge>
        <BaseBadge variant="violet">Violet</BaseBadge>
        <BaseBadge variant="teal">Teal</BaseBadge>
      </div>
    </Variant>
  </Story>
</template>

<script setup lang="ts">
import { reactive } from 'vue'
import BaseBadge, { type BadgeVariant } from './base-badge.vue'

const VARIANTS: BadgeVariant[] = [
  'default',
  'primary',
  'success',
  'danger',
  'warning',
  'info',
  'muted',
  'indigo',
  'blue',
  'violet',
  'teal',
]

const state = reactive<{ label: string; variant: BadgeVariant; dot: boolean }>({
  label: 'Activo',
  variant: 'success',
  dot: false,
})
</script>
