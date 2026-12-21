<template>
  <component
    :is="as"
    :type="as === 'button' ? 'button' : undefined"
    class="base-filter-button"
    :class="{ 'base-filter-button--active': activeCount > 0 }"
  >
    <component :is="iconComponent" :size="16" aria-hidden="true" />
    {{ label }}
    <span v-if="activeCount" class="count">{{ activeCount }}</span>
  </component>
</template>

<script setup lang="ts">
import './base-filter-button.css'
import { SlidersHorizontal } from 'lucide-vue-next'
import { computed, type Component } from 'vue'

/**
 * El botón que abre un panel de filtros, con el contador de los que hay puestos.
 *
 * El contador no es un adorno: es lo que separa «no hay nada» de «no hay nada
 * CON ESTE FILTRO», que es la confusión más cara de cualquier listado. Sin él,
 * quien deja un filtro puesto y vuelve al día siguiente cree que se han borrado
 * los datos.
 *
 * `as` existe para ir dentro de otro botón (el selector de columnas del grid,
 * que ya va dentro del botón que abre su desplegable): un `button` dentro de
 * otro no es HTML válido y el navegador lo deshace por su cuenta.
 */
const props = withDefaults(
  defineProps<{
    label: string
    /** Cuántos filtros hay puestos. 0 = ninguno, y el botón se ve apagado. */
    activeCount?: number
    icon?: Component
    as?: 'button' | 'span'
  }>(),
  { activeCount: 0, icon: undefined, as: 'button' }
)

/**
 * El icono por defecto se resuelve aquí y no en `withDefaults`: Vue trata un
 * default que sea función como una fábrica y lo llamaría, y un componente es
 * una función.
 */
const iconComponent = computed(() => props.icon ?? SlidersHorizontal)
</script>
