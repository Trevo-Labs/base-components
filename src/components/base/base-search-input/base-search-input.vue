<template>
  <div class="base-search-input">
    <Search :size="16" class="icon" aria-hidden="true" />
    <input
      v-model="model"
      class="input"
      type="search"
      :placeholder="placeholder"
      :aria-label="placeholder"
      @keyup.enter="emit('search', model)"
      @search="emit('search', model)"
    />
  </div>
</template>

<script setup lang="ts">
import './base-search-input.css'
import { Search } from 'lucide-vue-next'

/**
 * El buscador de una lista: la lupa dentro y el campo al lado.
 *
 * Sirve igual para filtrar en memoria (basta el `v-model`) que para preguntar
 * al servidor: el Intro (y la ✕ nativa del campo) se emite aparte como
 * `search`, para no lanzar una petición por cada tecla.
 */
withDefaults(defineProps<{ placeholder?: string }>(), { placeholder: 'Buscar' })

const emit = defineEmits<{ search: [value: string] }>()

const model = defineModel<string>({ default: '' })
</script>
