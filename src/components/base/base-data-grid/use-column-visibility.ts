import { computed, ref, watch, type ComputedRef, type Ref } from 'vue'

/**
 * Qué columnas se ven de una tabla.
 *
 * **Ocultar es de la vista, no de los datos.** Una columna escondida sigue
 * filtrando y sigue ordenando: el buscador y los filtros trabajan sobre las
 * filas enteras. Si escondes la columna por la que estás ordenando, las filas
 * NO se recolocan: pides ver menos y no se te puede mover todo.
 *
 * **Mientras no elija, manda la tabla.** Cada tabla marca como `secondary` lo
 * que no hace falta para el trabajo del día, y eso nace escondido. En cuanto la
 * persona toca algo, su elección manda.
 *
 * **Y se recuerda** si la tabla tiene `gridId`: en `localStorage`, con la
 * clave `base-data-grid:<gridId>:hidden`. Un proyecto que quiera guardarlo en
 * la ficha del usuario cambia `load` y `save` de abajo.
 */

/** Lo mínimo que hace falta saber de una columna para poder esconderla. */
interface HideableColumn {
  key: string
  label: string
  /**
   * De fábrica no se ve. Solo se respeta en tablas con el botón de columnas:
   * esconder algo que luego no hay forma de sacar sería perderlo.
   */
  secondary?: boolean
}

const STORAGE_PREFIX = 'base-data-grid:'

function storageKey(gridId: string): string {
  return `${STORAGE_PREFIX}${gridId}:hidden`
}

/** `null` si nunca eligió nada en esta tabla, o si no hay `localStorage`. */
function load(gridId: string): string[] | null {
  try {
    const raw = window.localStorage.getItem(storageKey(gridId))
    if (raw === null) return null
    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter((k): k is string => typeof k === 'string') : null
  } catch {
    return null
  }
}

function save(gridId: string, hidden: string[]) {
  try {
    window.localStorage.setItem(storageKey(gridId), JSON.stringify(hidden))
  } catch {
    // Sin almacenamiento (modo privado, cuota llena) la elección dura lo que la
    // pantalla: no es motivo para romper la tabla.
  }
}

/**
 * Genérico en la columna para que `visibleColumns` devuelva las columnas TAL
 * CUAL llegan, con su ancho y su alineación.
 */
export function useColumnVisibility<C extends HideableColumn>(
  columns: ComputedRef<C[]> | Ref<C[]>,
  gridId: ComputedRef<string | undefined> | Ref<string | undefined>,
  /**
   * Si esta tabla trae el botón de columnas. Sin él no se respetan las
   * `secondary`: nadie podría volver a sacarlas.
   */
  isAdjustable: ComputedRef<boolean | undefined> | Ref<boolean | undefined>
) {
  /**
   * Lo que la persona eligió, o `null` si nunca eligió nada aquí. `null` es
   * «todavía no ha tocado nada», que no es lo mismo que «las quiere todas»:
   * eso es una lista vacía y gana a las de fábrica.
   */
  const choice = ref<string[] | null>(gridId.value ? load(gridId.value) : null)
  watch(gridId, (id) => {
    choice.value = id ? load(id) : null
  })

  /** Lo que la tabla esconde mientras nadie diga lo contrario. */
  const defaultHidden = computed(() =>
    isAdjustable.value ? columns.value.filter((col) => col.secondary).map((col) => col.key) : []
  )

  const hidden = computed(() => choice.value ?? defaultHidden.value)

  /**
   * Las que se pintan. Se filtra sobre las columnas de verdad, así que una
   * clave guardada de una columna que ya no existe no encuentra a nadie.
   */
  const visibleColumns = computed(() =>
    columns.value.filter((col) => !hidden.value.includes(col.key))
  )

  const isVisible = (key: string) => !hidden.value.includes(key)

  const hiddenCount = computed(
    () => columns.value.filter((col) => hidden.value.includes(col.key)).length
  )

  const hasHidden = computed(() => hiddenCount.value > 0)

  /**
   * Una tabla sin columnas no es una tabla vacía: es una pantalla rota. Por
   * eso la última que queda no se puede quitar.
   */
  const isLastVisible = (key: string) => isVisible(key) && visibleColumns.value.length === 1

  function apply(next: string[]) {
    choice.value = next
    if (gridId.value) save(gridId.value, next)
  }

  function setVisible(key: string, visible: boolean) {
    if (visible) return apply(hidden.value.filter((k) => k !== key))
    if (isLastVisible(key)) return
    if (!hidden.value.includes(key)) apply([...hidden.value, key])
  }

  function showAll() {
    apply([])
  }

  return {
    visibleColumns,
    isVisible,
    isLastVisible,
    setVisible,
    showAll,
    hasHidden,
    hiddenCount,
  }
}
