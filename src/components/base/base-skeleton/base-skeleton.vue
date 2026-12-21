<template>
  <!-- Presets compuestos: replican la FORMA de la pantalla que va a aparecer.
       Se construyen con el propio átomo en modo `silent` para que solo el
       contenedor de más arriba anuncie la carga una vez. -->
  <div
    v-if="preset"
    :class="['base-skeleton', 'base-skeleton--preset', `base-skeleton--${preset}`]"
    v-bind="announcement"
  >
    <span v-if="!silent" class="sr-only">{{ label }}</span>

    <!-- Ficha de detalle: título, un par de acciones y la rejilla de campos. -->
    <template v-if="preset === 'detail'">
      <div class="detail-header">
        <BaseSkeleton variant="title" width="40%" silent />
        <div class="detail-actions">
          <BaseSkeleton variant="rect" width="88px" height="32px" silent />
          <BaseSkeleton variant="rect" width="88px" height="32px" silent />
        </div>
      </div>
      <div class="detail-fields">
        <div v-for="i in rows" :key="i" class="field">
          <BaseSkeleton variant="text" width="45%" height="11px" silent />
          <BaseSkeleton variant="rect" height="34px" silent />
        </div>
      </div>
    </template>

    <!-- Fila de tarjetas de métrica. -->
    <template v-else-if="preset === 'kpis'">
      <div v-for="i in rows" :key="i" class="kpi">
        <BaseSkeleton variant="text" width="60%" height="11px" silent />
        <BaseSkeleton variant="title" width="45%" silent />
      </div>
    </template>

    <!-- Lista simple: avatar/icono + dos líneas. -->
    <template v-else>
      <div v-for="i in rows" :key="i" class="list-item">
        <BaseSkeleton variant="circle" width="32px" silent />
        <div class="list-item-text">
          <BaseSkeleton variant="text" width="55%" silent />
          <BaseSkeleton variant="text" width="80%" height="11px" silent />
        </div>
      </div>
    </template>
  </div>

  <!-- Varias líneas de texto: la última sale más corta, como un párrafo real. -->
  <div v-else-if="lines > 1" class="base-skeleton base-skeleton--lines" v-bind="announcement">
    <span v-if="!silent" class="sr-only">{{ label }}</span>
    <span
      v-for="i in lines"
      :key="i"
      class="line"
      :style="i === lines ? { ...atomStyle, width: '60%' } : atomStyle"
      aria-hidden="true"
    />
  </div>

  <!-- Átomo suelto. -->
  <span
    v-else
    :class="['base-skeleton', 'base-skeleton--atom', `base-skeleton--${variant}`]"
    :style="atomStyle"
    v-bind="announcement"
    :aria-hidden="silent ? 'true' : undefined"
  >
    <span v-if="!silent" class="sr-only">{{ label }}</span>
  </span>
</template>

<script setup lang="ts">
import './base-skeleton.css'
import { computed } from 'vue'

// Nombre explícito: los presets se componen con el propio componente, y la
// autorreferencia por nombre de fichero es más frágil que declararlo.
defineOptions({ name: 'BaseSkeleton' })

/**
 * Marcador de posición con la forma del contenido que se está cargando.
 *
 * Se prefiere al típico «Cargando…» porque no mueve el layout al llegar los
 * datos: el hueco ya está reservado con el tamaño correcto. Por eso los presets
 * replican la forma real de cada pantalla en vez de ser cajas genéricas.
 *
 * Accesibilidad: las formas son decorativas (`aria-hidden`) y solo el
 * contenedor más externo anuncia la carga a un lector de pantalla. Los
 * esqueletos anidados van en modo `silent` para no repetir el anuncio.
 */
const props = withDefaults(
  defineProps<{
    /** Forma del átomo cuando no se usa `preset`. */
    variant?: 'text' | 'title' | 'circle' | 'rect'
    /** Composición que replica una pantalla: ficha, fila de métricas o lista. */
    preset?: 'detail' | 'kpis' | 'list'
    /** Nº de líneas de texto (solo en modo átomo). */
    lines?: number
    /** Nº de filas/campos/tarjetas que pinta el preset. */
    rows?: number
    width?: string
    height?: string
    /** No anuncia la carga: para esqueletos anidados dentro de otro. */
    silent?: boolean
    /** Lo que oye el lector de pantalla. */
    label?: string
  }>(),
  {
    variant: 'text',
    preset: undefined,
    lines: 1,
    rows: 4,
    width: undefined,
    height: undefined,
    silent: false,
    label: 'Cargando…',
  }
)

// `role="status"` + `aria-live` hacen que el lector anuncie la carga sin robar
// el foco. Solo lo lleva el esqueleto que no está anidado.
type Announcement = { role?: 'status'; 'aria-live'?: 'polite'; 'aria-busy'?: boolean }

const announcement = computed<Announcement>(() =>
  props.silent ? {} : { role: 'status', 'aria-live': 'polite', 'aria-busy': true }
)

const atomStyle = computed(() => ({
  width: props.width,
  height: props.height,
}))
</script>
