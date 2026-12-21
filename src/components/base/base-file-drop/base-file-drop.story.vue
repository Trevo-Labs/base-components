<template>
  <Story title="Componentes base/BaseFileDrop" group="base" icon="carbon:document-add">
    <Variant title="Playground">
      <template #default>
        <BaseFileDrop
          v-model="state.file"
          :accept="state.accept"
          :hint="state.hint"
          :disabled="state.disabled"
        />
        <p class="text-sm text-muted">Fichero: {{ state.file?.name ?? '(ninguno)' }}</p>
      </template>

      <template #controls>
        <HstText v-model="state.accept" title="accept" />
        <HstText v-model="state.hint" title="Ayuda" />
        <HstCheckbox v-model="state.disabled" title="Disabled" />
      </template>
    </Variant>

    <Variant title="Con fichero">
      <BaseFileDrop v-model="state.sample" />
    </Variant>
  </Story>
</template>

<script setup lang="ts">
import { reactive } from 'vue'
import BaseFileDrop from './base-file-drop.vue'

const state = reactive({
  file: null as File | null,
  sample: new File(['nombre;email'], 'contactos.csv', { type: 'text/csv' }) as File | null,
  accept: '.csv',
  hint: 'CSV separado por punto y coma, hasta 5 MB',
  disabled: false,
})
</script>
