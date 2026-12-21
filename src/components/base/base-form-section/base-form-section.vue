<template>
  <section
    :id="id"
    class="base-form-section"
    :class="`base-form-section--${layout}`"
    :aria-labelledby="titleId"
  >
    <header class="header">
      <h3 :id="titleId" class="title">
        <span v-if="number !== undefined" class="number" aria-hidden="true">
          {{ number }}
        </span>
        {{ title }}
      </h3>
      <p v-if="description" class="description">{{ description }}</p>
    </header>
    <div class="fields">
      <slot />
    </div>
  </section>
</template>

<script setup lang="ts">
import './base-form-section.css'
import { useId } from 'vue'

/**
 * Una sección de un formulario largo: título y una línea de ayuda a la
 * izquierda, los campos a la derecha. Parte un formulario de veinte campos en
 * bloques que se leen de un vistazo («Datos», «Dirección», «Contacto»). Cuando
 * no hay sitio, el título va encima de los campos.
 *
 * `layout="stacked"` lo pone siempre encima (formularios estrechos). Las
 * secciones seguidas se separan con una línea fina.
 */
withDefaults(
  defineProps<{
    title: string
    description?: string
    /** El número del paso delante del título. */
    number?: number
    id?: string
    layout?: 'side' | 'stacked'
  }>(),
  { description: undefined, number: undefined, id: undefined, layout: 'side' }
)

const titleId = useId()
</script>
