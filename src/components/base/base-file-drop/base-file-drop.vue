<template>
  <div
    class="base-file-drop"
    :class="{
      'base-file-drop--dragging': isDragging,
      'base-file-drop--filled': !!modelValue,
      'base-file-drop--disabled': disabled,
    }"
    @dragover.prevent="!disabled && (isDragging = true)"
    @dragleave="isDragging = false"
    @drop.prevent="onDrop"
  >
    <input
      :id="id"
      ref="input"
      type="file"
      class="input"
      :accept="accept"
      :disabled="disabled"
      :aria-describedby="hint ? `${id}-hint` : undefined"
      @change="onChange"
    />
    <template v-if="modelValue">
      <FileText :size="20" class="icon" aria-hidden="true" />
      <span class="text">
        <span class="name">{{ modelValue.name }}</span>
        <span class="hint">{{ formatSize(modelValue.size) }}</span>
      </span>
      <BaseButton variant="ghost" size="sm" :disabled="disabled" @click="openPicker">
        {{ changeLabel }}
      </BaseButton>
      <BaseButton
        variant="ghost"
        size="sm"
        :disabled="disabled"
        :aria-label="removeLabel"
        :title="removeLabel"
        @click="emit('update:modelValue', null)"
      >
        <X :size="16" aria-hidden="true" />
      </BaseButton>
    </template>
    <label v-else :for="id" class="empty">
      <Upload :size="20" class="icon" aria-hidden="true" />
      <span class="text">
        <span class="name">{{ chooseLabel }}</span>
        <span v-if="hint" :id="`${id}-hint`" class="hint">{{ hint }}</span>
      </span>
    </label>
  </div>
</template>

<script setup lang="ts">
import './base-file-drop.css'
import { ref, useId, useTemplateRef } from 'vue'
import { FileText, Upload, X } from 'lucide-vue-next'
import BaseButton from '../base-button/base-button.vue'

/**
 * Elegir un fichero, o soltarlo encima. Sustituye al campo nativo, que sale
 * como «Choose File / No file chosen» en el idioma del navegador y no en el de
 * la app. Con fichero, enseña su nombre y su tamaño, y deja cambiarlo o
 * quitarlo.
 */
const props = withDefaults(
  defineProps<{
    modelValue: File | null
    accept?: string
    hint?: string
    disabled?: boolean
    chooseLabel?: string
    changeLabel?: string
    removeLabel?: string
  }>(),
  {
    accept: undefined,
    hint: undefined,
    disabled: false,
    chooseLabel: 'Elige un fichero o suéltalo aquí',
    changeLabel: 'Cambiar',
    removeLabel: 'Quitar el fichero',
  }
)

const emit = defineEmits<{ 'update:modelValue': [file: File | null] }>()
const id = useId()
const input = useTemplateRef<HTMLInputElement>('input')
const isDragging = ref(false)

function onChange(e: Event) {
  const target = e.target
  if (!(target instanceof HTMLInputElement)) return
  emit('update:modelValue', target.files?.[0] ?? null)
  // Que elegir el mismo fichero otra vez vuelva a avisar.
  target.value = ''
}

function onDrop(e: DragEvent) {
  isDragging.value = false
  if (props.disabled) return
  const file = e.dataTransfer?.files?.[0]
  if (file) emit('update:modelValue', file)
}

function openPicker() {
  input.value?.click()
}

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}
</script>
