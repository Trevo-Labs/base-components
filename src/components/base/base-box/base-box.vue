<template>
  <div :class="['base-box', `base-box--${size}`]">
    <div v-if="title || $slots.header" class="header">
      <slot name="header">
        <span v-if="icon" :class="['icon', `icon--${tone}`]" aria-hidden="true">
          <component :is="icon" :size="size === 'sm' ? 14 : 16" />
        </span>
        <span class="heading">
          <span class="title">{{ title }}</span>
          <span v-if="subtitle" class="subtitle">{{ subtitle }}</span>
        </span>
      </slot>
      <!-- Lo que se hace con la caja, a la derecha del título: un enlace a la
           lista completa, un botón de añadir, una descarga. -->
      <div v-if="$slots.actions" class="actions">
        <slot name="actions" />
      </div>
    </div>
    <div v-if="$slots.default" :class="['body', { 'body--flush': flush }]">
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
import './base-box.css'
import type { Component } from 'vue'

withDefaults(
  defineProps<{
    /** Título opcional; renderiza la cabecera con estilo estándar. */
    title?: string
    /** Una línea bajo el título: de qué va la caja, o cuántos hay. */
    subtitle?: string
    /** Icono en un cuadrado de color delante del título. */
    icon?: Component
    /** El color del cuadrado del icono. Acento para categorizar; semántico solo si significa estado. */
    tone?: 'muted' | 'indigo' | 'blue' | 'violet' | 'teal' | 'success' | 'warning' | 'danger'
    /** Sin padding en el body (para tablas u otros contenidos a sangre). */
    flush?: boolean
    /**
     * `sm`: caja compacta, para la columna lateral de una ficha. Una caja con
     * dos datos no mide lo mismo que una con veinte.
     */
    size?: 'md' | 'sm'
  }>(),
  { tone: 'indigo', size: 'md' }
)
</script>
