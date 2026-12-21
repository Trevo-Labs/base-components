<template>
  <article class="base-action-card" :class="{ 'base-action-card--muted': muted }">
    <div class="header">
      <img v-if="image" :src="image" alt="" class="image" />
      <span v-else-if="icon" :class="['icon', `icon--${tone}`]">
        <component :is="icon" :size="18" aria-hidden="true" />
      </span>
      <div class="text">
        <h3 class="title">{{ title }}</h3>
        <p v-if="description" class="description">{{ description }}</p>
      </div>
    </div>
    <div v-if="$slots.default" class="body">
      <slot />
    </div>
    <div v-if="$slots.actions" class="actions">
      <slot name="actions" />
    </div>
  </article>
</template>

<script setup lang="ts">
import './base-action-card.css'
import type { Component } from 'vue'

export type ActionCardTone =
  'muted' | 'indigo' | 'blue' | 'violet' | 'teal' | 'success' | 'warning' | 'danger'

/**
 * Una tarjeta con identidad (icono en su cuadrado, o un logo), un título, una
 * línea y su acción en el pie: un producto de un plan, un módulo, una
 * integración. La acción vive con el dato que la provoca, no arriba a la
 * derecha de la página. La identidad la da el icono, nunca una banda de color.
 */
withDefaults(
  defineProps<{
    title: string
    description?: string
    icon?: Component
    tone?: ActionCardTone
    /** Un logo (URL) en lugar del icono. */
    image?: string
    /** Apagada: lo no contratado, lo que no está disponible. */
    muted?: boolean
  }>(),
  { description: undefined, icon: undefined, tone: 'indigo', image: undefined, muted: false }
)
</script>
