<template>
  <Story title="Componentes base/BasePageHeader" group="base" icon="carbon:page-first">
    <Variant title="Playground">
      <template #default>
        <BasePageHeader
          :title="state.title"
          :description="state.description"
          :back="state.withBack ? back : undefined"
        >
          <template v-if="state.withBadges" #badges>
            <BaseBadge variant="success">Activo</BaseBadge>
          </template>
          <template v-if="state.withActions" #actions>
            <BaseButton variant="secondary" size="sm">Exportar</BaseButton>
            <BaseButton size="sm">Nuevo</BaseButton>
          </template>
        </BasePageHeader>
      </template>

      <template #controls>
        <HstText v-model="state.title" title="Título" />
        <HstText v-model="state.description" title="Descripción" />
        <HstCheckbox v-model="state.withBack" title="Con migas de pan" />
        <HstCheckbox v-model="state.withBadges" title="Con badges" />
        <HstCheckbox v-model="state.withActions" title="Con acciones" />
      </template>
    </Variant>

    <Variant title="Solo título">
      <BasePageHeader title="Clientes" />
    </Variant>

    <Variant title="Con acciones">
      <BasePageHeader title="Clientes">
        <template #actions>
          <BaseButton variant="secondary" size="sm">Exportar</BaseButton>
          <BaseButton size="sm">Nuevo cliente</BaseButton>
        </template>
      </BasePageHeader>
    </Variant>

    <Variant title="Detalle con vuelta atrás">
      <BasePageHeader title="Marta Ruiz" :back="{ to: '/', label: 'Clientes' }">
        <template #badges>
          <BaseBadge variant="success">Activo</BaseBadge>
          <BaseBadge variant="muted">Cliente desde 2024</BaseBadge>
        </template>
        <template #actions>
          <BaseButton variant="danger" size="sm">Eliminar</BaseButton>
        </template>
      </BasePageHeader>
    </Variant>

    <Variant title="Camino completo, menú y toolbar">
      <BasePageHeader
        title="Revisión anual"
        description="Las migas enseñan el camino por el que se ha llegado."
        :breadcrumbs="[
          { to: '/', label: 'Clientes' },
          { to: '/', label: 'Marta Ruiz' },
        ]"
      >
        <template #actions>
          <BaseButton size="sm">Guardar</BaseButton>
        </template>
        <template #menu>
          <BaseButton variant="ghost" size="sm" aria-label="Más acciones">⋮</BaseButton>
        </template>
        <template #toolbar>
          <BaseBadge>Filtros de la vista aquí</BaseBadge>
        </template>
      </BasePageHeader>
    </Variant>
  </Story>
</template>

<script setup lang="ts">
import { reactive } from 'vue'
import BasePageHeader from './base-page-header.vue'
import BaseBadge from '../base-badge/base-badge.vue'
import BaseButton from '../base-button/base-button.vue'

const back = { to: '/', label: 'Clientes' }

const state = reactive({
  title: 'Marta Ruiz',
  description: '',
  withBack: true,
  withBadges: true,
  withActions: true,
})
</script>
