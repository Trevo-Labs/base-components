<template>
  <RouterLink v-if="to" :to="to" class="label-link" @click.stop>
    <slot />
  </RouterLink>
  <slot v-else />
</template>

<script setup lang="ts">
import './label-link.css'
// Importado y no dado por registrado: se monta dentro de etiquetas de
// formulario, y en un spec sin router un componente global se quedaría en un
// elemento desconocido sin que nada lo dijera.
import { RouterLink, type RouteLocationRaw } from 'vue-router'

/**
 * La etiqueta de un campo, convertida en atajo a la sección de la que sale.
 * En un formulario, «Categoría» no es solo el nombre del campo: es el sitio
 * donde se dan de alta las categorías.
 *
 * **El color no cambia**: se hereda el de la etiqueta. Al pasar por encima
 * aparecen el azul y el subrayado, igual que en `CellLink`. Un formulario con
 * ocho etiquetas azules parecería un índice.
 *
 * Si quien la usa no puede entrar en esa sección, no le pases `to`: un atajo
 * que rebota es peor que no tener atajo. El permiso lo decide el proyecto.
 *
 * El clic no se propaga: el enlace vive dentro de un `<label>`, y el navegador
 * activaría además el control asociado.
 */
defineProps<{
  /** A dónde. Sin esto, la etiqueta se pinta tal cual. */
  to?: RouteLocationRaw | null
}>()
</script>
