<template>
  <Story title="Componentes base/BaseSignaturePad" group="base" icon="carbon:pen">
    <Variant title="Playground">
      <template #default>
        <div class="story-stack">
          <BaseSignaturePad
            ref="pad"
            :hint="state.hint"
            :baseline-label="state.baselineLabel"
            @change="state.hasContent = $event"
          />
          <div class="story-row">
            <BaseButton variant="secondary" size="sm" @click="pad?.clear()">Borrar</BaseButton>
            <BaseButton size="sm" :disabled="!state.hasContent" @click="save">Guardar</BaseButton>
          </div>
          <img
            v-if="state.image"
            :src="state.image"
            alt="Firma guardada"
            style="max-width: 240px"
          />
        </div>
      </template>

      <template #controls>
        <HstText v-model="state.hint" title="Pista" />
        <HstText v-model="state.baselineLabel" title="Texto de la línea" />
      </template>
    </Variant>
  </Story>
</template>

<script setup lang="ts">
import { reactive, useTemplateRef } from 'vue'
import BaseSignaturePad from './base-signature-pad.vue'
import BaseButton from '../base-button/base-button.vue'

const pad = useTemplateRef<InstanceType<typeof BaseSignaturePad>>('pad')

const state = reactive({
  hint: 'Firma aquí',
  baselineLabel: 'firma',
  hasContent: false,
  image: '',
})

function save() {
  state.image = pad.value?.toDataURL() ?? ''
}
</script>
