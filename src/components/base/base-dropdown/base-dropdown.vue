<template>
  <div class="base-dropdown" @click.stop>
    <button
      ref="trigger"
      type="button"
      class="trigger"
      :class="{ 'trigger--open': open }"
      :aria-label="label"
      aria-haspopup="menu"
      :aria-expanded="open"
      @click="toggle"
    >
      <slot name="trigger">
        <MoreVertical :size="18" />
      </slot>
    </button>

    <Teleport to="body">
      <Transition name="dropdown">
        <div v-if="open" ref="panel" class="base-dropdown-menu" role="menu" :style="panelStyle">
          <slot :close="close" />
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import './base-dropdown.css'
import { onBeforeUnmount, onMounted, provide, useTemplateRef } from 'vue'
import { MoreVertical } from 'lucide-vue-next'
import { useFloatingPanel } from '@/composables/use-floating-panel'
import { CLOSE_MENU } from './menu'

withDefaults(defineProps<{ label?: string }>(), { label: 'Acciones' })

const GAP = 4
// Margen mínimo con el borde de la ventana: el menú nunca la toca ni se sale.
const VIEWPORT_MARGIN = 8

const { open, panelStyle, close, toggle } = useFloatingPanel({
  triggerEl: useTemplateRef<HTMLElement>('trigger'),
  panelEl: useTemplateRef<HTMLElement>('panel'),
  // Se mide el menú de verdad (su ancho depende del texto de los items) y se
  // encaja dentro de la ventana: alineado a la derecha del trigger y, si no
  // cabe, desplazado lo justo; abajo, o arriba si abajo no cabe, o pegado al
  // borde si no cabe en ninguno de los dos lados.
  position: (r, el): Record<string, string> => {
    // offsetWidth/Height y no getBoundingClientRect: la transición de entrada
    // lleva un transform que movería la medida.
    const w = el.offsetWidth
    const h = el.offsetHeight
    const vw = document.documentElement.clientWidth || window.innerWidth
    const vh = window.innerHeight
    const left = Math.max(VIEWPORT_MARGIN, Math.min(r.right - w, vw - w - VIEWPORT_MARGIN))

    const fitsBelow = r.bottom + GAP + h <= vh - VIEWPORT_MARGIN
    const fitsAbove = r.top - GAP - h >= VIEWPORT_MARGIN
    let top: number
    if (fitsBelow) top = r.bottom + GAP
    else if (fitsAbove) top = r.top - GAP - h
    else top = Math.max(VIEWPORT_MARGIN, vh - h - VIEWPORT_MARGIN)
    return { left: `${left}px`, top: `${top}px` }
  },
  // Un scroll que mueve el trigger cierra el menú en vez de perseguirlo.
  onScroll: 'close',
  // El root del componente frena el click, así que hay que escuchar en captura.
  outsideClickCapture: true,
})

// En captura y sin propagar: dentro de un BaseModal, Escape cierra el menú y no el modal.
function onKeydown(e: KeyboardEvent) {
  if (!open.value || e.key !== 'Escape') return
  e.stopPropagation()
  close()
}

// Las acciones (`BaseDropdownItem`) cierran el menú solas.
provide(CLOSE_MENU, close)

onMounted(() => document.addEventListener('keydown', onKeydown, true))
onBeforeUnmount(() => document.removeEventListener('keydown', onKeydown, true))
</script>
