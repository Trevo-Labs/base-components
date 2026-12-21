<template>
  <Story title="Componentes base/LabelLink" group="base" icon="carbon:link">
    <Variant title="Playground">
      <template #default>
        <label style="display: flex; flex-direction: column; gap: 4px; max-width: 280px">
          <span>
            <LabelLink :to="state.withLink ? state.to : null">{{ state.label }}</LabelLink>
          </span>
          <BaseInput v-model="value" placeholder="Escribe…" />
        </label>
      </template>

      <template #controls>
        <HstText v-model="state.label" title="Etiqueta" />
        <HstCheckbox v-model="state.withLink" title="Con enlace" />
        <HstText v-model="state.to" title="Destino" />
      </template>
    </Variant>
  </Story>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import LabelLink from './label-link.vue'
import BaseInput from '../base-input/base-input.vue'

const value = ref('')

const state = reactive({
  label: 'Categoría',
  withLink: true,
  to: '/categorias',
})
</script>
