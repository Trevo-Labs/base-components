<template>
  <Story title="Componentes base/BaseSectionTitle" group="base" icon="carbon:text-font">
    <Variant title="Playground">
      <template #default>
        <BaseSectionTitle
          :title="state.title"
          :count="state.withCount ? state.count : undefined"
          :description="state.description"
          :icon="state.withIcon ? Users : undefined"
          :tone="state.tone"
          :as="state.as"
        >
          <template v-if="state.withActions" #actions>
            <BaseButton size="sm" variant="ghost">Exportar</BaseButton>
          </template>
        </BaseSectionTitle>
      </template>

      <template #controls>
        <HstText v-model="state.title" title="Título" />
        <HstCheckbox v-model="state.withCount" title="Con contador" />
        <HstNumber v-model="state.count" title="Contador" />
        <HstText v-model="state.description" title="Descripción" />
        <HstCheckbox v-model="state.withIcon" title="Con icono" />
        <HstSelect v-model="state.tone" title="Tono" :options="TONES" />
        <HstSelect v-model="state.as" title="Nivel" :options="['h2', 'h3', 'h4']" />
        <HstCheckbox v-model="state.withActions" title="Con acciones" />
      </template>
    </Variant>
  </Story>
</template>

<script setup lang="ts">
import { reactive } from 'vue'
import { Users } from 'lucide-vue-next'
import BaseSectionTitle, { type SectionTitleTone } from './base-section-title.vue'
import BaseButton from '../base-button/base-button.vue'

const TONES: SectionTitleTone[] = [
  'muted',
  'indigo',
  'blue',
  'violet',
  'teal',
  'success',
  'warning',
  'danger',
]

const state = reactive<{
  title: string
  withCount: boolean
  count: number
  description: string
  withIcon: boolean
  tone: SectionTitleTone
  as: 'h2' | 'h3' | 'h4'
  withActions: boolean
}>({
  title: 'Equipo',
  withCount: true,
  count: 4,
  description: 'Las personas con acceso.',
  withIcon: true,
  tone: 'indigo',
  as: 'h3',
  withActions: true,
})
</script>
