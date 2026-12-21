<template>
  <div class="base-page-header">
    <!-- Migas: flecha de volver al padre + camino + tramo actual. El camino lo
         decide el proyecto: un padre fijo (`back`) o el camino por el que se ha
         llegado (`breadcrumbs`), para que «volver» lleve a donde se estaba. -->
    <nav v-if="parent" class="breadcrumb" :aria-label="breadcrumbLabel">
      <RouterLink v-slot="{ href, navigate }" :to="parent.to" custom>
        <a
          :href="href"
          class="back"
          :aria-label="`${backLabel} ${parent.label}`"
          :title="`${backLabel} ${parent.label}`"
          @click="go($event, parent, navigate)"
        >
          <ArrowLeft :size="16" aria-hidden="true" />
        </a>
      </RouterLink>
      <ol class="list">
        <li
          v-for="(crumb, i) in crumbs"
          :key="`${i}-${String(crumb.to)}`"
          :class="['item', { 'item--parent': crumb === parent }]"
        >
          <RouterLink v-slot="{ href, navigate }" :to="crumb.to" custom>
            <a :href="href" class="link" @click="go($event, crumb, navigate)">
              {{ crumb.label }}
            </a>
          </RouterLink>
          <ChevronRight :size="14" class="sep" aria-hidden="true" />
        </li>
        <li class="current" aria-current="page">{{ title }}</li>
      </ol>
    </nav>
    <div class="header">
      <div class="header-left">
        <!-- El h1 de la pantalla (axe, page-has-heading-one): el menú y la barra
             de arriba no llevan encabezado. -->
        <h1 class="title">{{ title }}</h1>
        <div v-if="$slots.badges" class="badges">
          <slot name="badges" />
        </div>
      </div>
      <div v-if="$slots.actions" class="header-actions">
        <slot name="actions" />
      </div>
      <!-- El menú de tres puntos va aparte de las acciones: en el móvil las
           acciones bajan a su propia línea a ancho completo, y el menú se queda
           arriba a la derecha, al lado del título, que es donde se busca. -->
      <div v-if="$slots.menu" class="menu">
        <slot name="menu" />
      </div>
    </div>
    <p v-if="description" class="description">{{ description }}</p>
    <!-- Lo que acota lo que se mira (un segmentado de vista, los filtros de
         un informe): línea propia bajo el título. En `#actions` solo van
         botones; un select ahí se iba a una línea entera y partía la fila. -->
    <div v-if="$slots.toolbar" class="toolbar">
      <slot name="toolbar" />
    </div>
  </div>
</template>

<script setup lang="ts">
import './base-page-header.css'
import { computed, getCurrentInstance } from 'vue'
import { ArrowLeft, ChevronRight } from 'lucide-vue-next'
import type { RouteLocationRaw, Router } from 'vue-router'

export interface Breadcrumb {
  to: RouteLocationRaw
  label: string
}

const props = withDefaults(
  defineProps<{
    title: string
    /** Una frase bajo el título: qué es esta pantalla, cuando el nombre no basta. */
    description?: string
    /**
     * De qué cuelga esta pantalla. Sin `back` ni `breadcrumbs` la pantalla es
     * de primer nivel (las del menú lateral) y no lleva migas.
     */
    back?: Breadcrumb
    /**
     * El camino entero, del más lejano al padre. Si viene, manda sobre `back`
     * (que queda como respaldo cuando el camino llega vacío: un enlace pegado,
     * una pestaña nueva).
     */
    breadcrumbs?: Breadcrumb[]
    /** Nombre accesible de las migas. */
    breadcrumbLabel?: string
    /** Lo que se lee antes del padre en la flecha de volver: «Volver a Clientes». */
    backLabel?: string
  }>(),
  {
    breadcrumbLabel: 'Ruta de navegación',
    backLabel: 'Volver a',
  }
)

const crumbs = computed<Breadcrumb[]>(() => {
  if (props.breadcrumbs?.length) return props.breadcrumbs
  return props.back ? [props.back] : []
})

const parent = computed(() => crumbs.value.at(-1) ?? null)

// El router que instaló la app, si lo hay. Ni `useRouter` ni `inject`: la
// cabecera sale en casi todas las vistas, y sus specs la montan a menudo sin
// router. Así se pinta igual y sin avisos de inyección.
const router = getCurrentInstance()?.appContext.config.globalProperties.$router as
  Router | undefined

/**
 * Si la miga es justo la pantalla anterior del historial, se vuelve con el
 * «atrás» del navegador en vez de apilar otra entrada: así se recupera el
 * scroll donde estaba y el atrás siguiente no rebota a la pantalla que se deja.
 */
function go(event: MouseEvent, crumb: Breadcrumb, navigate: (e?: MouseEvent) => unknown) {
  const isPlainClick =
    event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey
  if (router && isPlainClick && typeof crumb.to === 'string') {
    const previous: unknown = window.history.state?.back
    if (previous === crumb.to) {
      event.preventDefault()
      router.back()
      return
    }
  }
  navigate(event)
}
</script>
