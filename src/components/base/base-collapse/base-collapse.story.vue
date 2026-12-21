<template>
  <Story title="Componentes base/BaseCollapse" group="base" icon="carbon:collapse-all">
    <Variant title="Playground">
      <template #default>
        <div class="story-stack">
          <BaseButton
            variant="secondary"
            size="sm"
            :aria-expanded="state.open"
            aria-controls="collapse-playground"
            @click="state.open = !state.open"
          >
            {{ state.open ? 'Ocultar detalle' : 'Ver detalle' }}
          </BaseButton>
          <BaseCollapse id="collapse-playground" :open="state.open" :lazy="state.lazy">
            <div class="story-panel">
              <p>El contenido se pliega con la altura animada.</p>
              <p>Sin `lazy` se queda en el DOM: lo escrito dentro no se pierde.</p>
              <BaseInput v-model="state.text" placeholder="Escribe algo y pliega" />
            </div>
          </BaseCollapse>
        </div>
      </template>

      <template #controls>
        <HstCheckbox v-model="state.open" title="Abierto" />
        <HstCheckbox v-model="state.lazy" title="Lazy (solo en el DOM abierto)" />
      </template>
    </Variant>

    <Variant title="Como lista">
      <div class="story-stack">
        <BaseButton variant="ghost" size="sm" @click="listOpen = !listOpen">
          Grupo de enlaces
        </BaseButton>
        <BaseCollapse as="ul" :open="listOpen">
          <li>Uno</li>
          <li>Dos</li>
          <li>Tres</li>
        </BaseCollapse>
      </div>
    </Variant>
  </Story>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import BaseCollapse from './base-collapse.vue'
import BaseButton from '../base-button/base-button.vue'
import BaseInput from '../base-input/base-input.vue'

const state = reactive({ open: true, lazy: false, text: '' })
const listOpen = ref(false)
</script>
