<template>
  <!-- El título de una sección dentro de una caja o de una página: nombre,
       cuántos hay, y a la derecha lo que se puede hacer con ella. -->
  <div :class="['base-section-title', { 'base-section-title--described': description }]">
    <div class="main">
      <span v-if="icon" :class="['icon', `icon--${tone}`]" aria-hidden="true">
        <component :is="icon" :size="15" />
      </span>
      <component :is="as" class="text">
        {{ title }}
        <span v-if="count !== undefined" class="count" aria-hidden="true">
          {{ count }}
        </span>
      </component>
      <div v-if="$slots.actions" class="actions">
        <slot name="actions" />
      </div>
    </div>
    <p v-if="description" class="description">{{ description }}</p>
  </div>
</template>

<script setup lang="ts">
import './base-section-title.css'
import type { Component } from 'vue'

export type SectionTitleTone =
  'muted' | 'indigo' | 'blue' | 'violet' | 'teal' | 'success' | 'warning' | 'danger'

withDefaults(
  defineProps<{
    title: string
    /** Cuántos hay dentro. `0` se pinta; `undefined` no. */
    count?: number
    description?: string
    icon?: Component
    tone?: SectionTitleTone
    /** Nivel del encabezado. `h3` dentro de una caja; `h2` suelto en la página. */
    as?: 'h2' | 'h3' | 'h4'
  }>(),
  { count: undefined, description: undefined, icon: undefined, tone: 'muted', as: 'h3' }
)
</script>
