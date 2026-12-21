<template>
  <ul class="base-link-list" :class="`base-link-list--${size}`">
    <li
      v-for="item in visibleItems"
      :key="item.key"
      class="row"
      :class="{ 'row--muted': item.muted }"
    >
      <component :is="item.to ? RouterLink : 'div'" :to="item.to" class="link">
        <span v-if="item.lead" class="lead" :class="item.leadTone && `lead--${item.leadTone}`">
          {{ item.lead }}
        </span>
        <span class="text">
          <span class="title">{{ item.title }}</span>
          <span v-if="item.subtitle" class="subtitle">{{ item.subtitle }}</span>
        </span>
        <span v-if="item.badges?.length" class="badges">
          <BaseBadge v-for="b in item.badges" :key="b.label" :variant="b.variant">
            {{ b.label }}
          </BaseBadge>
        </span>
      </component>
      <div v-if="$slots.action" class="action">
        <slot name="action" :item="item" />
      </div>
    </li>
  </ul>
</template>

<script setup lang="ts">
import './base-link-list.css'
import { computed } from 'vue'
import { RouterLink, type RouteLocationRaw } from 'vue-router'
import BaseBadge, { type BadgeVariant } from '../base-badge/base-badge.vue'

export interface LinkListItem {
  key: string
  /** A dónde lleva la fila; sin `to`, la fila no es enlace. */
  to?: RouteLocationRaw
  /** El dato delante: una hora, una fecha. */
  lead?: string
  leadTone?: 'danger' | 'muted'
  title: string
  subtitle?: string
  badges?: { label: string; variant: BadgeVariant }[]
  /** Apagada: lo ya hecho, lo cancelado. */
  muted?: boolean
}

/**
 * Una lista corta de cosas a las que se va: las citas de hoy, los pedidos
 * pendientes, las facturas de un cliente. Cada fila es un enlace con un dato
 * delante, título, subtítulo y badges; la acción (Confirmar, Programar) va
 * fuera del enlace, en el slot `#action`. No es una tabla (no hay cabecera ni
 * columnas) ni pares etiqueta/valor (eso es `BaseKeyValue`).
 */
const props = withDefaults(
  defineProps<{
    items: LinkListItem[]
    /** Corta la lista: el «Ver todas» lo pone la caja que la contiene. */
    max?: number
    /** `sm` para una columna lateral. */
    size?: 'sm' | 'md'
  }>(),
  { max: undefined, size: 'md' }
)

const visibleItems = computed(() => (props.max ? props.items.slice(0, props.max) : props.items))
</script>
