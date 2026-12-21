import {
  getCurrentInstance,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
  type Ref,
  type WatchSource,
} from 'vue'

/**
 * Una tira (pestañas, segmentado) más ancha que el sitio que tiene, que se
 * desliza de lado sin barra a la vista. Dos cosas para que eso no esconda nada:
 *
 *   1. La activa se trae a la vista al montar y cada vez que cambia. Sin esto,
 *      la pestaña marcada podía quedarse fuera de la pantalla.
 *   2. El borde por el que queda algo se difumina (`.scroll-strip--more-*` en
 *      utilities.css). Sin barra de scroll, es la única pista de que hay más.
 *
 * `changeSources` son las fuentes que mueven la activa o el ancho de la tira.
 */
export function useScrollStrip(
  stripEl: Readonly<Ref<HTMLElement | null>>,
  activeSelector: string,
  changeSources: WatchSource<unknown>[]
) {
  const hasMoreStart = ref(false)
  const hasMoreEnd = ref(false)

  function measureOverflow() {
    const strip = stripEl.value
    if (!strip) return
    // Un píxel de margen: con zoom el scroll se queda en fracciones y el borde
    // parpadearía al llegar al final.
    hasMoreStart.value = strip.scrollLeft > 1
    hasMoreEnd.value = strip.scrollLeft + strip.clientWidth < strip.scrollWidth - 1
  }

  function bringActiveIntoView() {
    const strip = stripEl.value
    // Solo si la tira desborda: cabiendo entera no hay nada que mover, y así
    // `scrollIntoView` no puede tocar el scroll de la página.
    if (!strip || strip.scrollWidth <= strip.clientWidth) return
    const active = strip.querySelector<HTMLElement>(activeSelector)
    active?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }

  function place() {
    bringActiveIntoView()
    measureOverflow()
  }

  // La ruta también mueve la activa (pestañas con `to`). Se lee del `$route`
  // global y no con `useRoute()`: la tira se monta también sin router.
  const instance = getCurrentInstance()
  watch([...changeSources, () => instance?.proxy?.$route?.fullPath], async () => {
    await nextTick()
    place()
  })

  let observer: ResizeObserver | null = null

  onMounted(() => {
    place()
    if (typeof ResizeObserver !== 'undefined' && stripEl.value) {
      observer = new ResizeObserver(measureOverflow)
      observer.observe(stripEl.value)
    }
  })

  onBeforeUnmount(() => observer?.disconnect())

  return { hasMoreStart, hasMoreEnd, measureOverflow }
}
