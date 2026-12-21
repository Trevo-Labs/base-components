<template>
  <Story title="Componentes base/BaseSwitch" group="base" icon="carbon:toggle-right">
    <Variant title="Playground">
      <template #default>
        <BaseSwitch v-model="state.value" :disabled="state.disabled" :size="state.size">
          {{ state.label }}
        </BaseSwitch>
      </template>

      <template #controls>
        <HstText v-model="state.label" title="Etiqueta" />
        <HstCheckbox v-model="state.value" title="Activo" />
        <HstCheckbox v-model="state.disabled" title="Disabled" />
        <HstSelect v-model="state.size" title="Tamaño" :options="['md', 'sm']" />
      </template>
    </Variant>

    <Variant title="Estados">
      <div class="story-stack">
        <BaseSwitch :model-value="false">Desactivado</BaseSwitch>
        <BaseSwitch :model-value="true">Activado</BaseSwitch>
        <BaseSwitch :model-value="false" disabled>Deshabilitado</BaseSwitch>
        <BaseSwitch :model-value="true" disabled>Activado y deshabilitado</BaseSwitch>
      </div>
    </Variant>

    <Variant title="Pequeño">
      <div class="story-stack">
        <BaseSwitch :model-value="true" size="sm">Ver clientes</BaseSwitch>
        <BaseSwitch :model-value="false" size="sm">Editar clientes</BaseSwitch>
      </div>
    </Variant>

    <Variant title="Sin etiqueta">
      <BaseSwitch v-model="state.value" />
    </Variant>
  </Story>
</template>

<script setup lang="ts">
import { reactive } from 'vue'
import BaseSwitch from './base-switch.vue'

const state = reactive({
  label: 'Recibir notificaciones',
  value: true,
  disabled: false,
  size: 'md' as 'md' | 'sm',
})
</script>
