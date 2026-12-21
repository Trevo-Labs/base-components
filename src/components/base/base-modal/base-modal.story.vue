<template>
  <Story title="Componentes base/BaseModal" group="base" icon="carbon:popup">
    <Variant title="Playground">
      <template #default>
        <BaseButton @click="state.open = true">Abrir modal</BaseButton>
        <BaseModal
          v-model="state.open"
          :title="state.title"
          :size="state.size"
          :close-on-backdrop="state.closeOnBackdrop"
        >
          <p>{{ state.content }}</p>
          <template #footer>
            <BaseButton variant="secondary" @click="state.open = false">Cancelar</BaseButton>
            <BaseButton @click="state.open = false">Guardar</BaseButton>
          </template>
        </BaseModal>
      </template>

      <template #controls>
        <HstText v-model="state.title" title="Título" />
        <HstText v-model="state.content" title="Contenido" />
        <HstSelect v-model="state.size" title="Tamaño" :options="['sm', 'md', 'lg']" />
        <HstCheckbox v-model="state.closeOnBackdrop" title="Cerrar al pulsar fuera" />
        <HstCheckbox v-model="state.open" title="Abierto" />
      </template>
    </Variant>

    <Variant title="Tamaños">
      <div class="story-row">
        <BaseButton size="sm" @click="openSize('sm')">sm</BaseButton>
        <BaseButton size="sm" @click="openSize('md')">md</BaseButton>
        <BaseButton size="sm" @click="openSize('lg')">lg</BaseButton>
      </div>
      <BaseModal v-model="sizes.open" :title="`Modal ${sizes.size}`" :size="sizes.size">
        <p>Modal de tamaño {{ sizes.size }}.</p>
      </BaseModal>
    </Variant>

    <Variant title="Con icono">
      <BaseButton @click="withIcon = true">Abrir</BaseButton>
      <BaseModal v-model="withIcon" title="Nueva tarea">
        <template #icon><ClipboardList :size="18" /></template>
        <p>El slot icon va delante del título.</p>
      </BaseModal>
    </Variant>

    <Variant title="Obligatorio (mandatory)">
      <BaseButton @click="mandatory = true">Abrir</BaseButton>
      <BaseModal v-model="mandatory" title="Hay una versión nueva" mandatory>
        <p>Sin X ni Escape: el resto de la página queda inerte. Solo se sale por el pie.</p>
        <template #footer>
          <BaseButton @click="mandatory = false">Actualizar ahora</BaseButton>
        </template>
      </BaseModal>
    </Variant>

    <Variant title="Sin footer">
      <BaseButton @click="simple = true">Abrir</BaseButton>
      <BaseModal v-model="simple" title="Solo contenido">
        <p>Sin slot de footer no se renderiza el pie.</p>
      </BaseModal>
    </Variant>
  </Story>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import BaseModal from './base-modal.vue'
import { ClipboardList } from 'lucide-vue-next'
import BaseButton from '../base-button/base-button.vue'

type Size = 'sm' | 'md' | 'lg'

const state = reactive({
  open: false,
  title: 'Editar cliente',
  content: 'Contenido del modal.',
  size: 'md' as Size,
  closeOnBackdrop: false,
})

const sizes = reactive({ open: false, size: 'md' as Size })
const simple = ref(false)
const withIcon = ref(false)
const mandatory = ref(false)

function openSize(size: Size) {
  sizes.size = size
  sizes.open = true
}
</script>
