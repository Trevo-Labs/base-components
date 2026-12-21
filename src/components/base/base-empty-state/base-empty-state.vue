<template>
  <div
    :class="[
      'base-empty-state',
      { 'base-empty-state--compact': compact, 'base-empty-state--panel': panel },
    ]"
  >
    <!-- Sin icono propio sale la bandeja: un vacío con dibujo se entiende
         como «no hay nada» y no como «no ha cargado». El compacto va sin él. -->
    <span v-if="!compact && !$slots.icon" class="icon" aria-hidden="true">
      <component :is="icon ?? Inbox" :size="22" />
    </span>
    <slot name="icon" />
    <p v-if="text">{{ text }}</p>
    <!-- Lo que se puede hacer desde el vacío: crear el primero, reintentar. -->
    <div v-if="$slots.default" class="actions">
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
import './base-empty-state.css'
import type { Component } from 'vue'
import { Inbox } from 'lucide-vue-next'

defineProps<{
  text?: string
  /** Un icono de lucide en un círculo tenue, encima del texto. */
  icon?: Component
  compact?: boolean
  panel?: boolean
}>()
</script>
