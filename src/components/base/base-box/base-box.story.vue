<template>
  <Story title="Componentes base/BaseBox" group="base" icon="carbon:container-services">
    <Variant title="Playground">
      <template #default>
        <BaseBox
          :title="state.title"
          :subtitle="state.subtitle"
          :icon="state.withIcon ? Users : undefined"
          :tone="state.tone"
          :size="state.size"
          :flush="state.flush"
        >
          <p>{{ state.content }}</p>
        </BaseBox>
      </template>

      <template #controls>
        <HstText v-model="state.title" title="Título" />
        <HstText v-model="state.subtitle" title="Subtítulo" />
        <HstCheckbox v-model="state.withIcon" title="Con icono" />
        <HstSelect v-model="state.tone" title="Tono del icono" :options="TONES" />
        <HstSelect v-model="state.size" title="Tamaño" :options="['md', 'sm']" />
        <HstText v-model="state.content" title="Contenido" />
        <HstCheckbox v-model="state.flush" title="Flush (sin padding)" />
      </template>
    </Variant>

    <Variant title="Con título">
      <BaseBox title="Datos del cliente">
        <p>Contenido de la caja.</p>
      </BaseBox>
    </Variant>

    <Variant title="Con icono, subtítulo y acciones">
      <BaseBox title="Contactos" subtitle="3 personas" :icon="Users" tone="violet">
        <template #actions>
          <BaseButton variant="ghost" size="sm">Ver todos</BaseButton>
        </template>
        <p>Contenido de la caja.</p>
      </BaseBox>
    </Variant>

    <Variant title="Compacta (sm)">
      <BaseBox title="Estado" size="sm" :icon="Users" tone="teal">
        <p>Para la columna lateral de una ficha.</p>
      </BaseBox>
    </Variant>

    <Variant title="Cabecera personalizada">
      <BaseBox>
        <template #header>
          <span class="title">Facturas</span>
          <BaseBadge variant="warning">3 pendientes</BaseBadge>
        </template>
        <p>La cabecera admite cualquier contenido vía slot.</p>
      </BaseBox>
    </Variant>

    <Variant title="Sin cabecera">
      <BaseBox>
        <p>Caja sin título ni slot de cabecera.</p>
      </BaseBox>
    </Variant>

    <Variant title="Flush">
      <BaseBox title="Contenido a sangre" flush>
        <div style="padding: 24px; background: var(--color-surface-2)">
          Sin padding en el body: útil para tablas.
        </div>
      </BaseBox>
    </Variant>
  </Story>
</template>

<script setup lang="ts">
import { reactive } from 'vue'
import BaseBox from './base-box.vue'
import { Users } from 'lucide-vue-next'
import BaseBadge from '../base-badge/base-badge.vue'
import BaseButton from '../base-button/base-button.vue'

type Tone = 'muted' | 'indigo' | 'blue' | 'violet' | 'teal' | 'success' | 'warning' | 'danger'
const TONES: Tone[] = ['muted', 'indigo', 'blue', 'violet', 'teal', 'success', 'warning', 'danger']

const state = reactive<{
  title: string
  subtitle: string
  withIcon: boolean
  tone: Tone
  size: 'md' | 'sm'
  content: string
  flush: boolean
}>({
  title: 'Datos del cliente',
  subtitle: '',
  withIcon: false,
  tone: 'indigo',
  size: 'md',
  content: 'Contenido de la caja.',
  flush: false,
})
</script>
