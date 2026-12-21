<template>
  <!-- Las clases `--more-*` dicen hacia qué lado sigue habiendo pestañas fuera
       de la vista: el CSS difumina ese borde para avisar de que se puede
       deslizar. -->
  <div
    ref="strip"
    class="base-tabs scroll-strip"
    :class="{
      'scroll-strip--more-start': hasMoreStart,
      'scroll-strip--more-end': hasMoreEnd,
    }"
    role="tablist"
    @scroll.passive="measureOverflow"
  >
    <template v-for="tab in visibleTabs" :key="tab.key">
      <!-- Deshabilitada: se ve (para que se sepa que existe) pero no lleva a
           ningún sitio. Un `span` y no un enlace o botón: ni navega ni coge
           el foco con el tabulador. -->
      <span
        v-if="tab.disabled"
        role="tab"
        aria-disabled="true"
        :aria-selected="false"
        :title="tab.disabledHint"
        class="tab tab--disabled"
      >
        {{ tab.label }}
      </span>
      <RouterLink v-else-if="tab.to" :to="tab.to" custom v-slot="{ href, navigate, isActive }">
        <a
          :href="href"
          role="tab"
          :aria-selected="isActive"
          :class="['tab', { 'tab--active': isActive }]"
          @click="navigate"
        >
          {{ tab.label }}
          <span
            v-if="tab.count !== undefined"
            :class="['count', { 'count--danger': tab.tone === 'danger' }]"
            aria-hidden="true"
          >
            {{ tab.count }}
          </span>
        </a>
      </RouterLink>
      <button
        v-else
        type="button"
        role="tab"
        :aria-selected="modelValue === tab.key"
        :class="['tab', { 'tab--active': modelValue === tab.key }]"
        @click="emit('update:modelValue', tab.key)"
      >
        {{ tab.label }}
        <!-- `aria-hidden`: el número es un atajo visual. Si entrara en el
             nombre accesible, la pestaña pasaría de llamarse «Notas» a «Notas 3»
             al cargar los datos, y quien navega con lector de pantalla oiría un
             nombre distinto cada vez. -->
        <span
          v-if="tab.count !== undefined"
          :class="['count', { 'count--danger': tab.tone === 'danger' }]"
          aria-hidden="true"
        >
          {{ tab.count }}
        </span>
      </button>
    </template>
  </div>
</template>

<script setup lang="ts">
import './base-tabs.css'
import { computed, useTemplateRef } from 'vue'
import { useScrollStrip } from '@/composables/use-scroll-strip'

export interface Tab {
  key: string
  label: string
  // Si se indica, el tab navega a esta ruta (RouterLink) en vez de emitir update:modelValue.
  to?: string
  /**
   * Cuántos hay dentro. Se pinta al lado del nombre.
   *
   * `undefined` = no se sabe todavía (o no aplica) y no se pinta nada; `0` SÍ se
   * pinta, porque «0 contactos» es una respuesta y ahorra el clic de ir a mirarlo.
   */
  count?: number
  /**
   * `'danger'` pinta el número en rojo: hay algo ahí dentro que pide atención
   * (incidencias abiertas). Sin `tone`, el gris de siempre, para que un «1» de
   * incidencias no se lea igual que un «1» de notas.
   */
  tone?: 'danger'
  hidden?: boolean
  /** Se pinta en gris y no se puede abrir: lo que existe pero aún no está listo. */
  disabled?: boolean
  /** El porqué de `disabled`, en el `title` (p. ej. «Próximamente»). */
  disabledHint?: string
}

const props = defineProps<{
  tabs: Tab[]
  modelValue?: string
}>()

const emit = defineEmits<{ 'update:modelValue': [value: string] }>()

const visibleTabs = computed(() => props.tabs.filter((tab) => !tab.hidden))

// Más ancha que la pantalla (en el móvil, o con muchas pestañas), la tira se
// desliza de lado.
const strip = useTemplateRef<HTMLElement>('strip')
const { hasMoreStart, hasMoreEnd, measureOverflow } = useScrollStrip(strip, '.tab--active', [
  () => props.modelValue,
  () => visibleTabs.value.map((tab) => `${tab.key} ${tab.label} ${tab.count}`).join('|'),
])
</script>
