import { computed, ref, useId, type ComputedRef, type Ref } from 'vue'

export type SortDir = 'asc' | 'desc'

export interface SortState {
  key: string | null
  dir: SortDir
}

/** Lo mínimo que el ordenador necesita saber de una columna. */
export interface SortableColumn {
  key: string
  label?: string
  /**
   * `false` la deja sin ordenar. Una función dice por qué valor se compara
   * cuando la celda pinta algo distinto del campo (una etiqueta traducida, por
   * ejemplo): sin ella se ordenaría por el código del enum y no por lo que se lee.
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  sortable?: boolean | ((row: any) => unknown)
}

/** Compara dos valores: numérico si ambos lo son, si no `localeCompare`. */
function compareValues(a: unknown, b: unknown, locale: string): number {
  const aNil = a === null || a === undefined
  const bNil = b === null || b === undefined
  if (aNil && bNil) return 0
  if (aNil) return 1 // nulos al final
  if (bNil) return -1
  if (typeof a === 'number' && typeof b === 'number') return a - b
  if (typeof a === 'boolean' && typeof b === 'boolean') return Number(a) - Number(b)
  return String(a).localeCompare(String(b), locale, { numeric: true, sensitivity: 'base' })
}

/**
 * Ordenación por columna del BaseDataGrid: estado, ciclo asc → desc → sin orden
 * y las filas ya ordenadas. Aquí no se sabe nada de rejillas ni de celdas:
 * entra una lista y una columna, sale la lista ordenada.
 */
export function useGridSort<T>(
  rows: ComputedRef<T[]> | Ref<T[]>,
  columns: () => SortableColumn[],
  locale: () => string = () => 'es-ES'
) {
  const sortState = ref<SortState>({ key: null, dir: 'asc' })

  // Ordenable por defecto: solo se excluye lo que se marque con `sortable: false`.
  function isSortable(col: SortableColumn): boolean {
    return col.sortable !== false
  }

  /** Clic en cabecera: cicla asc → desc → sin orden para esa columna. */
  function toggleSort(col: SortableColumn) {
    if (sortState.value.key !== col.key) {
      sortState.value = { key: col.key, dir: 'asc' }
    } else if (sortState.value.dir === 'asc') {
      sortState.value = { key: col.key, dir: 'desc' }
    } else {
      sortState.value = { key: null, dir: 'asc' }
    }
  }

  // En modo tarjeta no hay cabecera que pulsar, así que el MISMO estado se
  // maneja con un select de columna y un botón de sentido: lo que se elija ahí
  // queda reflejado en las cabeceras al volver a escritorio.
  const sortSelectId = useId()
  const sortableColumns = computed(() => columns().filter(isSortable))

  const sortKey = computed({
    get: () => sortState.value.key ?? '',
    set: (key: string) => {
      // Al quitar el orden se vuelve a 'asc', para que la siguiente columna que
      // se elija empiece igual que si se hubiera pulsado su cabecera.
      sortState.value = { key: key || null, dir: key ? sortState.value.dir : 'asc' }
    },
  })

  function toggleSortDir() {
    sortState.value = { ...sortState.value, dir: sortState.value.dir === 'asc' ? 'desc' : 'asc' }
  }

  function ariaSort(col: SortableColumn): 'ascending' | 'descending' | 'none' | undefined {
    if (!isSortable(col)) return undefined
    if (sortState.value.key !== col.key) return 'none'
    return sortState.value.dir === 'asc' ? 'ascending' : 'descending'
  }

  /** Valor por el que se compara una fila en la columna activa. */
  function sortValue(row: T, col: SortableColumn): unknown {
    return typeof col.sortable === 'function'
      ? col.sortable(row)
      : (row as Record<string, unknown>)[col.key]
  }

  /** Filas ordenadas si hay columna activa; si no, las de entrada tal cual. */
  const sortedRows = computed(() => {
    const { key, dir } = sortState.value
    if (!key) return rows.value
    const col = columns().find((c) => c.key === key)
    if (!col) return rows.value
    const factor = dir === 'asc' ? 1 : -1
    return [...rows.value].sort(
      (a, b) => compareValues(sortValue(a, col), sortValue(b, col), locale()) * factor
    )
  })

  return {
    sortState,
    sortedRows,
    sortableColumns,
    sortSelectId,
    sortKey,
    isSortable,
    toggleSort,
    toggleSortDir,
    ariaSort,
  }
}
