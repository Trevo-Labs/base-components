<template>
  <Story title="Componentes base/BaseFormSection" group="base" icon="carbon:form">
    <Variant title="Playground">
      <template #default>
        <BaseFormSection
          :title="state.title"
          :description="state.description"
          :number="state.withNumber ? 1 : undefined"
          :layout="state.layout"
        >
          <BaseInput v-model="name" placeholder="Nombre" />
          <BaseInput v-model="email" type="email" placeholder="Correo" />
        </BaseFormSection>
      </template>

      <template #controls>
        <HstText v-model="state.title" title="Título" />
        <HstText v-model="state.description" title="Descripción" />
        <HstCheckbox v-model="state.withNumber" title="Con número" />
        <HstSelect v-model="state.layout" title="Layout" :options="['side', 'stacked']" />
      </template>
    </Variant>

    <Variant title="Formulario por pasos">
      <BaseFormSection title="Datos" description="Cómo se llama y a qué se dedica" :number="1">
        <BaseInput v-model="name" placeholder="Nombre" />
      </BaseFormSection>
      <BaseFormSection title="Dirección" description="Dónde está" :number="2">
        <BaseInput v-model="address" placeholder="Calle y número" />
      </BaseFormSection>
      <BaseFormSection title="Contacto" description="A quién se llama" :number="3">
        <BaseInput v-model="email" type="email" placeholder="Correo" />
      </BaseFormSection>
    </Variant>
  </Story>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import BaseFormSection from './base-form-section.vue'
import BaseInput from '../base-input/base-input.vue'

const name = ref('')
const email = ref('')
const address = ref('')

const state = reactive<{
  title: string
  description: string
  withNumber: boolean
  layout: 'side' | 'stacked'
}>({
  title: 'Datos',
  description: 'Lo básico para identificarlo',
  withNumber: false,
  layout: 'side',
})
</script>
