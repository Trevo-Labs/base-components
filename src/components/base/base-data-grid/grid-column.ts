/** Una columna de `BaseDataGrid`. */
export interface GridColumn {
  key: string
  label: string
  /**
   * Con sitio justo, se queda los restos (y en qué proporción, si hay varias).
   * Sin ninguna, la columna de contenido más ancho. Con sitio de sobra no
   * cuenta: el sobrante va a todas en proporción a su contenido. Ver
   * `use-column-widths.ts`.
   */
  flex?: number
  /**
   * Ancho de la columna. Con unidad (`'120px'`) es un ancho fijo: no se mide ni
   * se toca. Un número plano (`'3'`) equivale a `flex: 3`.
   */
  width?: string
  /**
   * Hasta dónde crece con su contenido cuando falta sitio (ej. '320px'). Sin
   * esto, 360 px o el 40 % de la tabla. Con sitio de sobra crece hasta verse
   * entera: el tope decide quién cede primero, no un ancho fijo.
   */
  maxWidth?: string
  /** Alineación del contenido. Por defecto 'left'. */
  align?: 'left' | 'center' | 'right'
  /**
   * Todas las columnas son ordenables por defecto. Aquí solo se toca para:
   *   - `false` → desactivar la ordenación en esta columna.
   *   - función → valor por el que comparar, cuando no basta el campo `key`
   *     (columna calculada, o `key` que no existe como campo de la fila).
   *
   * El parámetro es `any` a propósito: cada vista tipa su accessor con su
   * propia fila (`(t: Task) => …`), y un `unknown` rompería esa asignación por
   * contravarianza. El grid siempre le pasa la fila completa.
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  sortable?: boolean | ((row: any) => unknown)
  /**
   * De fábrica no se ve: está a un clic en el botón de columnas.
   *
   * Para lo que hace falta de vez en cuando y no para el trabajo del día: una
   * tabla de trece columnas no se lee, se adivina. Solo tiene efecto con
   * `columnPicker` activo, que es lo que da la forma de recuperarlas.
   */
  secondary?: boolean
  /**
   * La celda que da nombre a la fila (el cliente, el producto…).
   *
   * Solo cambia el modo tarjeta: ahí va de título, sin etiqueta delante y en
   * negrita, y las acciones suben a su lado, arriba a la derecha. En tabla no
   * hace nada. Una por tabla; si se marcan varias, vale la primera visible.
   */
  primary?: boolean
  /**
   * `false` → no sale en el modo tarjeta.
   *
   * Para lo que en una tabla se lee de un vistazo pero en una tarjeta solo
   * alarga la lista de pares. Sigue en la tabla, en el buscador, en los
   * filtros y en el orden.
   */
  mobile?: boolean
}

/** La clase de su alineación. A la izquierda es lo de serie: ninguna. */
export function alignClass(col: Pick<GridColumn, 'align'>): string {
  return col.align && col.align !== 'left' ? `align-${col.align}` : ''
}

/**
 * `width: '3'` (número plano) es un reparto, no un ancho: se pasa a `flex`
 * para que el medidor de anchos no lo tome por un ancho fijo.
 */
export function normalizeColumn<C extends GridColumn>(col: C): C {
  const width = col.width?.trim()
  if (width && /^\d+(\.\d+)?$/.test(width)) {
    return { ...col, width: undefined, flex: col.flex ?? Number(width) }
  }
  return col
}
