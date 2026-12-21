<template>
  <RouterLink v-if="to" :to="to" :class="classes" @click="close">
    <slot />
  </RouterLink>
  <a v-else-if="href" :href="href" :class="classes" @click="close">
    <slot />
  </a>
  <button v-else type="button" :class="classes" :disabled="disabled" @click="close">
    <slot />
  </button>
</template>

<script setup lang="ts">
import { computed, inject } from 'vue'
import { RouterLink, type RouteLocationRaw } from 'vue-router'
import { CLOSE_MENU } from './menu'

/**
 * Una acción de un `BaseDropdown`: cierra el menú y hace lo suyo (el `@click` de
 * quien la pone), o lleva a algún sitio (`to`, o `href` fuera de la aplicación).
 * Sin esto, cada acción era un `<button>` que cerraba a mano con el `close` del slot.
 *
 * Los estilos son los de `.dropdown-item` en base-dropdown.css.
 */
const props = defineProps<{
  /** En rojo: borra o anula. */
  danger?: boolean
  /** La elegida, en un menú que es un selector. */
  active?: boolean
  to?: RouteLocationRaw
  href?: string
  /** Se ve pero no se hace (solo las acciones, no los enlaces). */
  disabled?: boolean
}>()

const close = inject(CLOSE_MENU, () => {})

const classes = computed(() => [
  'dropdown-item',
  { 'dropdown-item--danger': props.danger, 'dropdown-item--active': props.active },
])
</script>
