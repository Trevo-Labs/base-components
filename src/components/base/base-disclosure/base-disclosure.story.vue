<template>
  <Story title="Componentes base/BaseDisclosure" group="base" icon="carbon:chevron-right">
    <Variant title="Playground">
      <template #default>
        <BaseDisclosure v-model:open="state.open" :label="state.label" :variant="state.variant">
          <p class="text-sm">
            El contenido aparece con la altura animada. El botón lleva su
            <code>aria-expanded</code>
            y apunta al cuerpo con
            <code>aria-controls</code>
            .
          </p>
        </BaseDisclosure>
      </template>

      <template #controls>
        <HstText v-model="state.label" title="Texto" />
        <HstSelect v-model="state.variant" title="Variante" :options="['link', 'muted', 'title']" />
        <HstCheckbox v-model="state.open" title="Abierto" />
      </template>
    </Variant>

    <Variant title="Variantes">
      <div class="story-stack">
        <BaseDisclosure label="Ver la explicación">
          <p class="text-sm">link: para «ver más» dentro de una caja.</p>
        </BaseDisclosure>
        <BaseDisclosure label="Hechos (3)" variant="muted">
          <p class="text-sm">muted: para lo que está de más.</p>
        </BaseDisclosure>
        <BaseDisclosure label="Datos de facturación" variant="title">
          <p class="text-sm">title: para plegar una sección entera.</p>
        </BaseDisclosure>
      </div>
    </Variant>

    <Variant title="Resumen en slot">
      <BaseDisclosure variant="muted">
        <template #summary>
          Completadas
          <BaseBadge>3</BaseBadge>
        </template>
        <p class="text-sm">Lo que ya está hecho.</p>
      </BaseDisclosure>
    </Variant>
  </Story>
</template>

<script setup lang="ts">
import { reactive } from 'vue'
import BaseDisclosure from './base-disclosure.vue'
import BaseBadge from '../base-badge/base-badge.vue'

const state = reactive<{ label: string; variant: 'link' | 'muted' | 'title'; open: boolean }>({
  label: 'Más opciones',
  variant: 'link',
  open: false,
})
</script>
