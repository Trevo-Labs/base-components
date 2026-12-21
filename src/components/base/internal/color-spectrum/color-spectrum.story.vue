<template>
  <Story title="Internos/ColorSpectrum" group="internal" icon="carbon:color-palette">
    <Variant title="Selector libre">
      <div class="story-panel" style="max-width: 264px">
        <ColorSpectrum v-model="state.color" />
      </div>
      <p class="text-sm text-muted">Emitido (al soltar): {{ state.color }}</p>
    </Variant>
  </Story>
</template>

<script setup lang="ts">
import { reactive } from 'vue'
import ColorSpectrum from './color-spectrum.vue'

const state = reactive({ color: '#3b5bb5' })
</script>
