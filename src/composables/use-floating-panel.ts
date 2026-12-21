import { nextTick, onBeforeUnmount, onMounted, ref, type ShallowRef } from 'vue'

/** Ref a un elemento del template, tal y como lo devuelve `useTemplateRef`. */
type ElementRef = Readonly<ShallowRef<HTMLElement | null>>

export interface FloatingPanelOptions {
  /** El elemento que ancla el panel (el botón o el control visible). */
  triggerEl: ElementRef
  /** El panel teleportado. */
  panelEl: ElementRef
  /**
   * Calcula el estilo del panel a partir del rectángulo del trigger y del panel
   * ya renderizado. Es lo único que cambia de verdad entre un select, un
   * date-picker y un dropdown, así que lo pone cada componente.
   */
  position: (triggerRect: DOMRect, panelEl: HTMLElement) => Record<string, string>
  /**
   * Qué hacer cuando la página hace scroll con el panel abierto:
   * `'reposition'` lo recoloca (select, date-picker), `'close'` lo cierra (dropdown)
   * si el scroll ha movido el trigger. Un scroll dentro del panel no cuenta.
   */
  onScroll?: 'reposition' | 'close'
  /**
   * Escuchar el click de fuera en fase de captura. Necesario cuando el trigger
   * o el panel frenan la propagación del click.
   */
  outsideClickCapture?: boolean
}

/**
 * Panel flotante teleportado a `<body>` con `position: fixed`: apertura, cierre,
 * recolocación y limpieza de listeners.
 *
 * Lo comparten BaseSelect, BaseDatePicker y BaseDropdown. Vive aquí sobre todo
 * por el cleanup: tres copias de los mismos `removeEventListener` es donde se
 * cuelan las fugas cuando se toca uno y no los otros.
 */
export function useFloatingPanel(options: FloatingPanelOptions) {
  const open = ref(false)
  const panelStyle = ref<Record<string, string>>({})
  // Dónde estaba el trigger al colocar el panel. Con `onScroll: 'close'`, un
  // scroll solo cierra si el trigger se ha movido de ahí: el evento llega un
  // fotograma después del desplazamiento, y el que hizo falta para llegar al
  // trigger (la rueda justo antes del clic) llegaba con el panel ya abierto y lo
  // cerraba sin que nada se hubiera movido.
  let placedAt: { top: number; left: number } | null = null

  /** Recalcula la posición del panel. No hace nada si aún no está en el DOM. */
  function reposition() {
    const trigger = options.triggerEl.value
    const panel = options.panelEl.value
    if (!trigger || !panel) return
    const rect = trigger.getBoundingClientRect()
    panelStyle.value = options.position(rect, panel)
    placedAt = { top: rect.top, left: rect.left }
  }

  function close() {
    if (!open.value) return
    open.value = false
    placedAt = null
    window.removeEventListener('scroll', onScroll, true)
    window.removeEventListener('resize', close)
  }

  function hasTriggerMoved() {
    const rect = options.triggerEl.value?.getBoundingClientRect()
    if (!rect || !placedAt) return true
    return Math.abs(rect.top - placedAt.top) >= 1 || Math.abs(rect.left - placedAt.left) >= 1
  }

  function onScroll(e: Event) {
    // Desplazarse por dentro del panel (una lista larga) no lo mueve ni lo cierra.
    if (e.target instanceof Node && options.panelEl.value?.contains(e.target)) return
    if (options.onScroll === 'close') {
      if (hasTriggerMoved()) close()
    } else reposition()
  }

  async function openPanel() {
    if (open.value) return
    // Se pinta primero arriba a la izquierda, donde tiene todo el ancho, para
    // que `position` mida su tamaño natural; luego se coloca, antes del primer
    // pintado.
    panelStyle.value = { left: '0px', top: '0px' }
    open.value = true
    await nextTick()
    reposition()
    window.addEventListener('scroll', onScroll, true)
    window.addEventListener('resize', close)
  }

  async function toggle() {
    if (open.value) close()
    else await openPanel()
  }

  function onOutsideClick(e: MouseEvent) {
    if (!open.value) return
    const target = e.target as Node
    // El panel está teleportado fuera del trigger: cuenta como "dentro".
    if (options.triggerEl.value?.contains(target) || options.panelEl.value?.contains(target)) return
    close()
  }

  const capture = !!options.outsideClickCapture

  onMounted(() => document.addEventListener('click', onOutsideClick, capture))
  onBeforeUnmount(() => {
    document.removeEventListener('click', onOutsideClick, capture)
    close()
  })

  return { open, panelStyle, openPanel, close, toggle, reposition }
}
