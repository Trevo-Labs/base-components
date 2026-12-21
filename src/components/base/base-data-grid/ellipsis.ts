import type { Directive } from 'vue'

const pending = new Set<HTMLElement>()

/**
 * Mide todas a la vez y después escribe. De una en una, cada `title` escrito
 * obligaba al navegador a recalcular el layout para medir la siguiente: en un
 * listado de 2.000 filas, más de un segundo con la pantalla parada.
 */
function measureAll() {
  const measures = [...pending].map((el) => ({ el, isCut: el.scrollWidth > el.clientWidth }))
  pending.clear()
  for (const { el, isCut } of measures) {
    if (isCut) el.setAttribute('title', el.textContent?.trim() ?? '')
    else el.removeAttribute('title')
  }
}

/** Al acabar el pintado en curso, una vez para todas las que haya. */
function scheduleMeasure(el: HTMLElement) {
  if (pending.size === 0) queueMicrotask(measureAll)
  pending.add(el)
}

/**
 * Pone `title` con el texto solo cuando está cortado, para que el tooltip
 * nativo aparezca únicamente si de verdad hay «…».
 */
export const vEllipsis: Directive<HTMLElement> = {
  mounted: scheduleMeasure,
  updated: scheduleMeasure,
}
