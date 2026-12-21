import { computed, type ComputedRef, type ModelRef, type Ref } from 'vue'

/**
 * Marcar filas de una tabla.
 *
 * Trabaja sobre las filas VISIBLES: «se seleccionan todas» significa las de
 * esta página, no las mil que hay detrás del filtro, y se suman a lo marcado
 * antes sin quitarlo. Marcar sin querer mil filas y borrarlas es un accidente
 * que no se puede deshacer.
 */
export function useGridSelection<T>(
  visibleRows: ComputedRef<T[]> | Ref<T[]>,
  selected: ModelRef<T[]> | Ref<T[]>,
  /**
   * Campo que identifica una fila. Sin él se comparan por referencia, que solo
   * vale mientras el listado no se recargue.
   */
  rowKey: () => string | undefined
) {
  function keyOf(row: T): unknown {
    const key = rowKey()
    return key ? (row as Record<string, unknown>)[key] : row
  }

  const selectedKeys = computed(() => new Set(selected.value.map(keyOf)))

  function isSelected(row: T): boolean {
    return selectedKeys.value.has(keyOf(row))
  }

  const selectedRows = computed(() => selected.value)
  const selectedCount = computed(() => selected.value.length)
  // Se compara con las filas que se ven, no con todo lo marcado: lo elegido y
  // ahora oculto por el buscador o un filtro no marca la cabecera ni se pierde
  // al pulsarla.
  const allSelected = computed(
    () => visibleRows.value.length > 0 && visibleRows.value.every((row) => isSelected(row))
  )
  const someSelected = computed(() => selectedCount.value > 0 && !allSelected.value)

  function toggleRow(row: T) {
    selected.value = isSelected(row)
      ? selected.value.filter((r) => keyOf(r) !== keyOf(row))
      : [...selected.value, row]
  }

  /** Añade o quita las filas que se ven; las ocultas se quedan como están. */
  function toggleAll() {
    if (allSelected.value) {
      const visibleNow = new Set(visibleRows.value.map(keyOf))
      selected.value = selected.value.filter((r) => !visibleNow.has(keyOf(r)))
    } else {
      const added = visibleRows.value.filter((row) => !isSelected(row))
      selected.value = [...selected.value, ...added]
    }
  }

  function clearSelection() {
    selected.value = []
  }

  return {
    isSelected,
    selectedRows,
    selectedCount,
    allSelected,
    someSelected,
    toggleRow,
    toggleAll,
    clearSelection,
  }
}
