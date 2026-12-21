<template>
  <Story title="Componentes base/BaseAuthCard" group="base" icon="carbon:login">
    <Variant title="Playground">
      <template #default>
        <BaseAuthCard :title="state.title" :subtitle="state.subtitle">
          <template #logo>
            <LockKeyhole :size="40" aria-hidden="true" />
          </template>
          <form @submit.prevent>
            <BaseInput v-model="email" type="email" placeholder="tu@correo.com" />
            <BaseInput v-model="password" type="password" placeholder="Contraseña" />
            <BaseButton type="submit">Entrar</BaseButton>
          </form>
          <template v-if="state.withFooter" #footer>
            <a href="#">He olvidado la contraseña</a>
          </template>
        </BaseAuthCard>
      </template>

      <template #controls>
        <HstText v-model="state.title" title="Título" />
        <HstText v-model="state.subtitle" title="Subtítulo" />
        <HstCheckbox v-model="state.withFooter" title="Con pie" />
      </template>
    </Variant>
  </Story>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import { LockKeyhole } from 'lucide-vue-next'
import BaseAuthCard from './base-auth-card.vue'
import BaseButton from '../base-button/base-button.vue'
import BaseInput from '../base-input/base-input.vue'

const email = ref('')
const password = ref('')

const state = reactive({
  title: 'Entrar',
  subtitle: 'Con tu correo y tu contraseña',
  withFooter: true,
})
</script>
