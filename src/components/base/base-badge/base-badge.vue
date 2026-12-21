<template>
  <span :class="['base-badge', `base-badge--${variant}`, { 'base-badge--dot': dot }]">
    <!-- El punto delante: para estados, que así se distinguen de las
         categorías con el mismo aspecto de píldora. -->
    <span v-if="dot" class="dot" aria-hidden="true" />
    <slot />
  </span>
</template>

<script lang="ts">
/**
 * Los siete primeros son semánticos (estados); los cuatro últimos, acentos
 * decorativos para categorías. Se exporta para los mapas estado → variante.
 */
export type BadgeVariant =
  | 'default'
  | 'primary'
  | 'success'
  | 'danger'
  | 'warning'
  | 'info'
  | 'muted'
  | 'indigo'
  | 'blue'
  | 'violet'
  | 'teal'
</script>

<script setup lang="ts">
import './base-badge.css'

withDefaults(
  defineProps<{
    variant?: BadgeVariant
    /** Un punto de color delante del texto, para estados. */
    dot?: boolean
  }>(),
  {
    variant: 'default',
    dot: false,
  }
)
</script>
