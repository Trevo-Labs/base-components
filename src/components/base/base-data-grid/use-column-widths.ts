import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch, type Ref } from 'vue'

/**
 * Cuánto mide cada columna.
 *
 * Hasta el 15/11/2026 el grid repartía el ancho a partes iguales (`1fr` a
 * cada columna), así que una fecha de diez caracteres ocupaba lo mismo que
 * una descripción, y en un portátil de 1366 px con siete columnas las
 * cabeceras salían cortadas («DESCRIPCI…», «PROGRAMA…»). Ahora cada columna
 * mide lo que su contenido pide, con un tope, y lo que sobra se lo lleva una.
 *
 * Dos piezas:
 *
 *   - `computeTracks` es pura: de los anchos naturales medidos y el ancho
 *     disponible sale el `grid-template-columns`. Se prueba sola.
 *   - `useColumnWidths` mide. Pone un frame la rejilla en `max-content`, lee
 *     el ancho de cada celda y vuelve: todo antes de pintar, sin parpadeo. En
 *     jsdom no hay layout (todo mide 0) y se cae al reparto de siempre, así
 *     que los tests de las vistas no notan nada.
 *
 * El reparto se hace en JS y sale en píxeles, no en `minmax(min, max)` para
 * que lo resuelva el navegador: con un `fr` por medio, Grid da primero el
 * espacio a las columnas con tope y a la flexible solo lo que sobra, así que
 * en una tabla apretada la columna más ancha —justo la flexible— se quedaba
 * en su mínimo mientras las demás crecían hasta su tope.
 */

/** Lo que hace falta saber de una columna para darle su ancho. */
interface WidthColumn {
  key: string
  /** Ancho fijo en px (`'120px'`). Se respeta tal cual. */
  width?: string
  /** Tope para una columna que crece con su contenido (`'320px'`) cuando falta sitio. */
  maxWidth?: string
  /** Con sitio justo, la que se queda los restos (y en qué proporción, si hay varias). */
  flex?: number
}

/**
 * Por debajo de esto una columna no baja aunque falte sitio: con menos no se
 * lee ni una fecha. Con siete columnas y la de acciones suman menos de 860 px,
 * que es donde la tabla pasa a tarjetas, así que casi nunca hace falta scroll.
 */
export const MIN_WIDTH = 88

/**
 * Hasta aquí, una columna corta se queda con todo lo que pide antes de que se
 * reparta nada: lo que mide un badge, una fecha con hora o un importe. Era
 * 120 hasta el 21/11/2026, y en 1366 px «21/11/26, 15:00» (154 con su padding)
 * y un nombre de persona salían cortados para que la descripción, que sí
 * parte en dos líneas, se quedara 25 px más.
 */
const COMFORT_WIDTH = 160

/** Lo que una columna puede crecer con su contenido si nadie le pone tope. */
export const DEFAULT_CAP = 360

/** Y nunca más de esta parte de la tabla, por ancho que sea su contenido. */
const RELATIVE_CAP = 0.4

function px(value: string | undefined): number | null {
  if (!value) return null
  const n = Number.parseFloat(value)
  return Number.isFinite(n) ? n : null
}

/**
 * El `grid-template-columns` de la tabla, una entrada por columna.
 *
 * Sin medidas (`naturalWidths` vacío) es el reparto de antes: cada columna `1fr`
 * (o su `flex`), que es lo único que se puede hacer sin saber cuánto ocupa nada.
 *
 * Con medidas, cada columna tiene un mínimo y un máximo:
 *   - el máximo es su ancho natural, acotado por su tope (`maxWidth`, o el
 *     menor entre 360 px y el 40 % del ancho disponible);
 *   - el mínimo es ese natural o 88 px, lo que sea menor: una columna corta
 *     (una fecha, un badge) se queda con lo suyo y una larga puede encoger;
 *   - y nunca por debajo del `floor` de su cabecera (la palabra más larga de
 *     la etiqueta): una cabecera cortada a media palabra es peor que una
 *     celda con puntos suspensivos.
 *
 * Y se reparte `availableWidth` (el ancho de la tabla menos las columnas
 * fijas, la de selección y la de acciones):
 *   - si cabe todo a su máximo, cada una va a su máximo; con lo que sobra, las
 *     que su tope cortaba crecen hasta su natural (sin pasar del 40 % de la
 *     tabla), y lo que aún sobre lo reparte el navegador entre todas en
 *     proporción a su ancho (`minmax(ancho, <ancho>fr)`);
 *   - si no, todas parten de su mínimo y lo que queda se reparte en
 *     proporción a lo que cada una querría crecer, sin pasar de su máximo;
 *   - si ni los mínimos caben, cada una va a su mínimo y la tabla desborda su
 *     caja, que hace scroll.
 */
export function computeTracks(
  columns: WidthColumn[],
  naturalWidths: Record<string, number>,
  availableWidth: number,
  floors: Record<string, number> = {}
): string[] {
  const hasMeasures = columns.some((c) => !c.width && (naturalWidths[c.key] ?? 0) > 0)
  if (!hasMeasures) {
    return columns.map((c) => (c.width ? c.width : `minmax(0, ${c.flex ?? 1}fr)`))
  }

  // Lo que llega es el ancho de la tabla menos la selección y las acciones; las
  // columnas de ancho fijo se descuentan aquí. Hasta el 21/11/2026 no se hacía,
  // y con el reparto del sobrante la flexible se llevaba también lo que ya
  // ocupaban ellas: con 822 px de nombre en una caja de 878 más dos
  // columnas fijas de 112, y la tabla se salía de la caja.
  if (availableWidth > 0) {
    const fixedTotal = columns.reduce((s, c) => s + (c.width ? (px(c.width) ?? 0) : 0), 0)
    availableWidth = Math.max(1, availableWidth - fixedTotal)
  }

  // El tope relativo nunca baja del mínimo: en una caja muy estrecha el 40 %
  // sería menos de lo que hace falta para leer una fecha.
  const cap =
    availableWidth > 0
      ? Math.max(MIN_WIDTH, Math.min(DEFAULT_CAP, availableWidth * RELATIVE_CAP))
      : DEFAULT_CAP

  const freeColumns = columns.filter((c) => !c.width)
  const limits = new Map(
    freeColumns.map((c) => {
      const floor = Number.isFinite(floors[c.key]) ? floors[c.key]! : 0
      const natural = Math.max(naturalWidths[c.key] ?? 0, MIN_WIDTH, floor)
      const max = Math.max(Math.min(natural, px(c.maxWidth) ?? cap), floor)
      const min = Math.max(Math.min(natural, MIN_WIDTH, max), floor)
      // Lo que pide una columna corta (un badge, una fecha) es poco y vale
      // mucho: a 3 px de su natural, «Pendiente» ya sale con puntos
      // suspensivos. Si hay sitio para dárselo a todas, es su mínimo.
      const comfort = Math.max(Math.min(natural, COMFORT_WIDTH, max), floor)
      return [c.key, { min, max, comfort }]
    })
  )
  const comfortSum = freeColumns.reduce((s, c) => s + limits.get(c.key)!.comfort, 0)
  if (availableWidth <= 0 || comfortSum <= availableWidth) {
    for (const l of limits.values()) l.min = l.comfort
  }

  // Quién absorbe el sobrante: las que lo piden con `flex`; si ninguna, la de
  // contenido más ancho (que suele ser el nombre o la descripción).
  const flexibleKeys = new Set(freeColumns.filter((c) => c.flex).map((c) => c.key))
  if (!flexibleKeys.size && freeColumns.length) {
    const widest = freeColumns.reduce((a, b) =>
      (naturalWidths[b.key] ?? 0) > (naturalWidths[a.key] ?? 0) ? b : a
    )
    flexibleKeys.add(widest.key)
  }

  // El reparto. Sin ancho conocido (todavía no se ha medido la tabla) se va al
  // máximo, que es lo que haría una tabla con sitio de sobra.
  const widths = new Map<string, number>()
  let isRoomy = false
  const maxSum = freeColumns.reduce((s, c) => s + limits.get(c.key)!.max, 0)
  const minSum = freeColumns.reduce((s, c) => s + limits.get(c.key)!.min, 0)
  if (availableWidth <= 0) {
    for (const c of freeColumns) widths.set(c.key, limits.get(c.key)!.max)
  } else if (maxSum <= availableWidth) {
    // Sobra sitio. Hasta el 21/11/2026 aquí cada columna se quedaba en su tope
    // y todo el sobrante iba a la flexible: en una pantalla de 2000 px la
    // descripción se llevaba 800 px para un texto de 360 mientras el producto
    // salía con puntos suspensivos en sus 240. Los topes son para cuando falta
    // sitio; con sitio de sobra, primero se ve entero lo que se estaba
    // cortando, y lo que quede se reparte entre todas.
    for (const c of freeColumns) widths.set(c.key, limits.get(c.key)!.max)
    let spare = availableWidth - maxSum
    // 1. Las cortadas, hasta su natural. Ni con sitio de sobra pasa una de
    //    `RELATIVE_CAP` de la tabla: una nota de 2000 px no se lo come todo.
    const fullNaturals = new Map(
      freeColumns.map((c) => {
        const natural = Math.max(naturalWidths[c.key] ?? 0, limits.get(c.key)!.max)
        const ceiling = Math.max(limits.get(c.key)!.max, availableWidth * RELATIVE_CAP)
        return [c.key, Math.min(natural, ceiling)]
      })
    )
    growTowards(widths, fullNaturals, spare)
    // 2. Lo que queda, entre todas en proporción a su ancho (sin `flex`: con
    //    `flex: 2` el nombre de un proyecto se llevaba el doble y volvía a
    //    sobrarle media columna): una tabla holgada por igual. Lo
    //    reparte el navegador con un `fr` por columna, no se calcula aquí: con
    //    píxeles fijos que sumaban justo el disponible, cualquier píxel de más
    //    ensanchaba la caja, la caja se volvía a medir y la tabla crecía sola.
    isRoomy = true
  } else if (minSum >= availableWidth) {
    for (const c of freeColumns) widths.set(c.key, limits.get(c.key)!.min)
  } else {
    // Cada una crece desde su mínimo en proporción a lo que querría crecer.
    // Las que llegan a su máximo se congelan y su resto vuelve al reparto.
    for (const c of freeColumns) widths.set(c.key, limits.get(c.key)!.min)
    growTowards(
      widths,
      new Map(freeColumns.map((c) => [c.key, limits.get(c.key)!.max])),
      availableWidth - minSum
    )
  }

  // Redondeo: hacia arriba en las que no absorben (a 1 px de su natural, un
  // badge ya sale con puntos suspensivos), y lo que queda se lo lleva la
  // primera flexible, que además lleva `1fr` para rellenar hasta el borde.
  const rounded = new Map<string, number>()
  for (const c of freeColumns) rounded.set(c.key, Math.ceil(widths.get(c.key)!))
  const [firstFlexible] = flexibleKeys
  if (availableWidth > 0 && firstFlexible && !isRoomy) {
    const others = freeColumns
      .filter((c) => c.key !== firstFlexible)
      .reduce((s, c) => s + rounded.get(c.key)!, 0)
    const rest = Math.floor(availableWidth - others)
    rounded.set(
      firstFlexible,
      Math.max(limits.get(firstFlexible)!.min, Math.min(rounded.get(firstFlexible)!, rest))
    )
  }

  // Con el redondeo hacia arriba los suelos pueden pasarse del disponible en
  // unos píxeles, y eso es justo lo que no puede pasar (la tabla se saldría de
  // la caja). El exceso lo cede la que más margen tiene sobre su mínimo.
  const roomyFloors = new Map(rounded)
  if (isRoomy && availableWidth > 0) {
    let excess = [...roomyFloors.values()].reduce((a, b) => a + b, 0) - availableWidth
    while (excess > 0) {
      const [k, v] = [...roomyFloors].reduce((a, b) =>
        b[1] - limits.get(b[0])!.min > a[1] - limits.get(a[0])!.min ? b : a
      )
      if (v <= limits.get(k)!.min) break
      const take = Math.min(excess, v - limits.get(k)!.min)
      roomyFloors.set(k, v - take)
      excess -= take
    }
  }

  return columns.map((c) => {
    if (c.width) return c.width
    const colWidth = rounded.get(c.key)!
    // Holgada: cada una con su ancho como suelo y un `fr` proporcional a él,
    // así el sobrante se reparte en la misma proporción.
    if (isRoomy) {
      return `minmax(${roomyFloors.get(c.key)}px, ${Math.max(1, Math.round(colWidth))}fr)`
    }
    return flexibleKeys.has(c.key) ? `minmax(${colWidth}px, ${c.flex ?? 1}fr)` : `${colWidth}px`
  })
}

/**
 * Reparte `sobra` entre las columnas que aún no llegan a su `objetivo`, cada
 * una en proporción a lo que le falta. Las que llegan se congelan y su resto
 * vuelve al reparto. Toca `anchos` y devuelve lo que no se ha podido dar.
 */
function growTowards(
  widths: Map<string, number>,
  targets: Map<string, number>,
  spare: number
): number {
  const pendingKeys = new Set(
    [...targets].filter(([k, o]) => o - widths.get(k)! >= 0.5).map(([k]) => k)
  )
  while (spare > 0.5 && pendingKeys.size) {
    const wanted = [...pendingKeys].reduce((s, k) => s + (targets.get(k)! - widths.get(k)!), 0)
    if (wanted <= 0) break
    const round = spare
    for (const k of [...pendingKeys]) {
      const target = targets.get(k)!
      const missing = target - widths.get(k)!
      const share = Math.min(missing, (round * missing) / wanted)
      widths.set(k, widths.get(k)! + share)
      spare -= share
      if (target - widths.get(k)! < 0.5) pendingKeys.delete(k)
    }
  }
  return spare
}

/**
 * Mide las columnas visibles cada vez que cambian ellas o las filas, y da los
 * tracks para `computeTracks`.
 *
 * `isMeasuring` lo lee el componente para poner la rejilla en `max-content`
 * mientras se lee: con tracks en `max-content`, el ancho de cualquier celda de
 * una columna es el de su contenido más ancho. Como cabecera y filas son
 * rejillas distintas, se lee el máximo de todas las celdas de la columna.
 */
export function useColumnWidths(
  wrapper: Ref<HTMLElement | null>,
  columns: Ref<WidthColumn[]>,
  rows: Ref<unknown[]>,
  options: {
    /**
     * Si la rejilla está pintando filas de verdad o el esqueleto. Las filas
     * suelen llegar al store ANTES de que `loading` baje, así que medir solo
     * cuando cambian las filas dejaba la medida del esqueleto (cabeceras y
     * huecos) y la tabla se quedaba con los mínimos.
     */
    isLoading?: () => boolean
    /** Píxeles que no se reparten: la columna de selección y la de acciones. */
    reserved?: () => number
  } = {}
) {
  const naturalWidths = ref<Record<string, number>>({})
  const floors = ref<Record<string, number>>({})
  const tableWidth = ref(0)
  const isMeasuring = ref(false)

  let isPending = false

  async function measure() {
    const el = wrapper.value
    if (!el || isPending) return
    isPending = true
    isMeasuring.value = true
    // Un tick para que la rejilla se pinte en max-content; la lectura de abajo
    // fuerza el layout, y el vuelto a false se aplica antes del siguiente
    // repintado: la pantalla no llega a ver la rejilla ancha.
    await nextTick()
    try {
      const measures: Record<string, number> = {}
      const minimums: Record<string, number> = {}
      for (const cell of el.querySelectorAll<HTMLElement>('[data-col]')) {
        const key = cell.dataset.col!
        // Hacia arriba y sin redondear antes: `offsetWidth` redondea al entero
        // más cercano, y con escalado de pantalla (125 %, 175 %) una fecha de
        // 143,4 px medía 143 y salía con puntos suspensivos.
        measures[key] = Math.max(measures[key] ?? 0, Math.ceil(cell.getBoundingClientRect().width))
        if (cell.classList.contains('th')) minimums[key] = headerMinWidth(cell)
      }
      naturalWidths.value = measures
      floors.value = minimums
      tableWidth.value = el.clientWidth
    } finally {
      isMeasuring.value = false
      isPending = false
    }
  }

  // Al cambiar las columnas, las filas que se ven (filtro, orden, página) o
  // al pasar del esqueleto a los datos.
  watch([columns, rows, () => options.isLoading?.()], () => void measure(), { flush: 'post' })

  // Y cuando cambia lo que hay DENTRO de las celdas sin que cambien las filas:
  // un nombre se resuelve desde otro store que llega
  // después, y medir solo con las filas dejaba esas columnas con el ancho de
  // su «—». Solo nodos y texto, no atributos: la propia medida toca estilos y
  // clases, y mirándolos se entraría en bucle. Un rAF agrupa la ráfaga.
  let mutations: MutationObserver | null = null
  let rafId = 0
  function remeasure() {
    if (isMeasuring.value || rafId) return
    rafId = requestAnimationFrame(() => {
      rafId = 0
      void measure()
    })
  }

  // Al cambiar el ancho de la tabla solo cambia el reparto: no hace falta medir.
  let observer: ResizeObserver | null = null
  onMounted(() => {
    void measure()
    const el = wrapper.value
    if (!el) return
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => {
        if (wrapper.value) tableWidth.value = wrapper.value.clientWidth
      })
      observer.observe(el)
    }
    if (typeof MutationObserver !== 'undefined') {
      mutations = new MutationObserver(remeasure)
      mutations.observe(el, { childList: true, characterData: true, subtree: true })
    }
    // La fuente de verdad llega después del primer pintado: con la de reserva
    // las medidas salen distintas.
    if (typeof document !== 'undefined' && 'fonts' in document) {
      void document.fonts.ready.then(remeasure)
    }
  })
  onBeforeUnmount(() => {
    observer?.disconnect()
    mutations?.disconnect()
    if (rafId) cancelAnimationFrame(rafId)
  })

  const tracks = computed(() => {
    const available = tableWidth.value > 0 ? tableWidth.value - (options.reserved?.() ?? 0) : 0
    return computeTracks(columns.value, naturalWidths.value, available, floors.value)
  })

  return { tracks, isMeasuring }
}

let canvas: CanvasRenderingContext2D | null | undefined

/**
 * Lo que mide la palabra más larga de la cabecera, con el padding de la celda y
 * el chevron de ordenar: el ancho por debajo del cual la etiqueta se partiría
 * a media palabra. Se mide con un canvas y la fuente de la propia celda, que
 * es más barato que pintar cada palabra.
 */
function headerMinWidth(th: HTMLElement): number {
  const label = th.querySelector('.th-label')?.textContent?.trim() ?? ''
  if (!label) return 0
  if (canvas === undefined) canvas = document.createElement('canvas').getContext('2d')
  if (!canvas) return 0
  const style = getComputedStyle(th)
  canvas.font = style.font
  const word = Math.max(...label.split(/\s+/).map((w) => canvas!.measureText(w).width))
  // `column-gap` es «normal» en una cabecera no ordenable (no es flex): un
  // NaN aquí acababa en un `NaNpx` que invalidaba la rejilla entera.
  const toNumber = (v: string) => (Number.isFinite(Number.parseFloat(v)) ? Number.parseFloat(v) : 0)
  const extras =
    toNumber(style.paddingLeft) +
    toNumber(style.paddingRight) +
    (th.querySelector<HTMLElement>('.th-sort')?.offsetWidth ?? 0) +
    toNumber(style.columnGap)
  const total = Math.ceil(word + extras)
  return Number.isFinite(total) ? total : 0
}
