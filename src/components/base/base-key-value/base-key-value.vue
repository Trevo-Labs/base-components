<template>
  <!-- Pares etiqueta/valor de una ficha en lectura. Se leen como texto, con la
       etiqueta pequeña encima: no como un formulario deshabilitado. -->
  <dl
    :class="['base-key-value', `base-key-value--${cols}`, { 'base-key-value--sm': size === 'sm' }]"
  >
    <div v-for="item in items" :key="item.key" :class="['item', { 'item--wide': item.wide }]">
      <dt class="label">
        <LabelLink :to="item.labelTo">{{ item.label }}</LabelLink>
      </dt>
      <dd :class="['value', { 'value--mono': item.mono }]">
        <slot :name="`value-${item.key}`" :item="item">
          <RouterLink v-if="item.to && hasValue(item)" :to="item.to" class="link">
            {{ item.value }}
          </RouterLink>
          <a
            v-else-if="item.href && hasValue(item)"
            :href="item.href"
            class="link"
            target="_blank"
            rel="noopener noreferrer"
          >
            {{ item.value }}
          </a>
          <CopyableText v-else-if="item.copyable && hasValue(item)" :text="String(item.value)" />
          <span v-else-if="hasValue(item)">{{ item.value }}</span>
          <span v-else class="empty">{{ item.empty ?? '—' }}</span>
        </slot>
        <span v-if="item.hint" class="hint">{{ item.hint }}</span>
      </dd>
    </div>
  </dl>
</template>

<script setup lang="ts">
import './base-key-value.css'
import { RouterLink, type RouteLocationRaw } from 'vue-router'
import LabelLink from '../label-link/label-link.vue'
import CopyableText from '../copyable-text/copyable-text.vue'

export interface KeyValueItem {
  key: string
  label: string
  value?: string | number | null
  /** Debajo del valor: de dónde sale, o qué significa. */
  hint?: string
  /** El valor es un enlace a otra ficha. */
  to?: RouteLocationRaw
  /** El valor es un enlace externo (un teléfono, un correo, una web). */
  href?: string
  /** Referencias, códigos, coordenadas: con el botón de copiar. */
  copyable?: boolean
  /** Fuente mono: números de serie, importes alineados. */
  mono?: boolean
  /** Ocupa toda la fila. */
  wide?: boolean
  /** Lo que se pinta sin valor. Por defecto, un guion. */
  empty?: string
  /** La sección de la que sale el dato: la etiqueta enlaza ahí (ver LabelLink). */
  labelTo?: RouteLocationRaw | null
}

/**
 * Los datos de una ficha en modo lectura. Cada valor puede ser un enlace, un
 * enlace externo o copiable, o tener su propio slot `#value-<key>` (un badge).
 */
withDefaults(
  defineProps<{
    items: KeyValueItem[]
    /** Columnas en escritorio. Caen a una por debajo de 560px. */
    cols?: 1 | 2 | 3
    size?: 'sm' | 'md'
  }>(),
  { cols: 2, size: 'md' }
)

function hasValue(item: KeyValueItem) {
  return item.value !== null && item.value !== undefined && item.value !== ''
}
</script>
