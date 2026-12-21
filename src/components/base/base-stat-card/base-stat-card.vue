<template>
  <!-- La tarjeta de métrica: un número, qué cuenta y, si hace falta, cómo va o
       adónde lleva. -->
  <div
    :class="[
      'base-stat-card',
      `base-stat-card--${tone}`,
      {
        'base-stat-card--compact': compact,
        'base-stat-card--link': isClickable,
        'base-stat-card--md': size === 'md',
      },
    ]"
  >
    <component
      :is="isClickable ? (to ? RouterLink : 'button') : 'div'"
      v-bind="to ? { to } : isClickable ? { type: 'button' } : {}"
      class="main"
      @click="onClick"
    >
      <span v-if="icon" class="icon" aria-hidden="true">
        <component :is="icon" :size="compact ? 16 : 20" />
      </span>
      <span class="body">
        <span class="label">{{ label }}</span>
        <span :class="['value', alert && `value--${alert}`]">
          {{ value }}
        </span>
        <span v-if="trend" :class="['trend', `trend--${trend.tone}`]">
          <component :is="trendIcon" :size="14" aria-hidden="true" />
          {{ trend.text }}
        </span>
        <span v-else-if="detail" :class="['detail', alert === 'danger' && 'detail--danger']">
          {{ detail }}
        </span>
      </span>
    </component>
  </div>
</template>

<script setup lang="ts">
import './base-stat-card.css'
import { computed, getCurrentInstance, type Component } from 'vue'
import { RouterLink, type RouteLocationRaw } from 'vue-router'
import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-vue-next'

/** Cómo va la cifra frente a algo (el periodo anterior): flecha, texto y si eso es bueno. */
export interface StatTrend {
  direction: 'up' | 'down' | 'flat'
  text: string
  tone: 'better' | 'worse' | 'neutral'
}

export type StatTone =
  'indigo' | 'blue' | 'violet' | 'teal' | 'success' | 'warning' | 'danger' | 'muted'

/**
 * Para rejillas de métricas, con `.stat-grid` (utilities.css) alrededor.
 * Sin `to` ni `@click` es un div; con `to`, un enlace; con `@click`, un botón.
 */
const props = withDefaults(
  defineProps<{
    label: string
    value?: string | number
    /** Una línea debajo del número: qué cuenta, o qué pasa si está a cero. */
    detail?: string
    icon?: Component
    /**
     * El color del icono. Los acentos son para categorizar; verde, ámbar y
     * rojo solo si el número significa de verdad correcto, aviso o problema.
     */
    tone?: StatTone
    /** Tiñe el número (y el detalle, en `danger`): hay que actuar. */
    alert?: 'warning' | 'danger'
    trend?: StatTrend | null
    /** Adónde lleva la tarjeta. Con `@click` y sin `to`, es un botón. */
    to?: RouteLocationRaw
    /** Una línea: etiqueta y número en fila. Para barras de métricas. */
    compact?: boolean
    /**
     * `lg` (por defecto) es para cifras: un número grande. `md` para valores
     * que son texto (una fecha con hora, «Sin citas»), que a tamaño grande se
     * parten en dos líneas en cuanto la tarjeta va en una fila de cuatro.
     */
    size?: 'md' | 'lg'
  }>(),
  {
    value: undefined,
    detail: undefined,
    icon: undefined,
    tone: 'indigo',
    alert: undefined,
    trend: null,
    to: undefined,
    compact: false,
    size: 'lg',
  }
)

const emit = defineEmits<{ click: [] }>()

// `click` es un emit, así que Vue no lo deja en `attrs`: se mira en los props
// crudos del vnode para saber si alguien escucha.
const instance = getCurrentInstance()
const hasClickListener = computed(() => !!instance?.vnode.props?.onClick)
const isClickable = computed(() => !!props.to || hasClickListener.value)

const trendIcon = computed(() => {
  if (!props.trend) return Minus
  if (props.trend.direction === 'up') return ArrowUpRight
  if (props.trend.direction === 'down') return ArrowDownRight
  return Minus
})

function onClick() {
  if (hasClickListener.value) emit('click')
}
</script>
