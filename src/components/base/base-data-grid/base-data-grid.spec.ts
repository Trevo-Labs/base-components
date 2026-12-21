import { render, fireEvent, screen } from '@testing-library/vue'
import { defineComponent, h, ref } from 'vue'
import { describe, it, expect, beforeEach } from 'vitest'
import BaseDataGrid from './base-data-grid.vue'

/**
 * El `<select>` nativo, oculto, de un BaseSelect a partir de su trigger: la
 * etiqueta nombra al combobox, pero el valor lo guarda el nativo.
 */
function nativeSelect(control: HTMLElement): HTMLSelectElement {
  if (control instanceof HTMLSelectElement) return control
  for (let el = control.parentElement; el; el = el.parentElement) {
    const select = el.querySelector('select')
    if (select) return select
  }
  throw new Error('No es un BaseSelect: no tiene select nativo')
}

interface Row {
  id: string
  nombre: string
  email: string
}

const rows: Row[] = [
  { id: '1', nombre: 'Ana', email: 'ana@x.com' },
  { id: '2', nombre: 'Bruno', email: 'bruno@x.com' },
  { id: '3', nombre: 'Carla', email: 'carla@x.com' },
]

const columns = [
  { key: 'nombre', label: 'Nombre' },
  { key: 'email', label: 'Email' },
]

function renderGrid(props: Record<string, unknown> = {}) {
  return render(BaseDataGrid, {
    props: { columns, rows, rowKey: 'id', ...props },
  })
}

const filtroNombre = [
  {
    key: 'nombre',
    label: 'Nombre',
    type: 'select' as const,
    accessor: 'nombre',
    options: [
      { value: 'Ana', label: 'Ana' },
      { value: 'Bruno', label: 'Bruno' },
    ],
  },
]

describe('BaseDataGrid', () => {
  /**
   * Elegir qué columnas se ven.
   *
   * El botón vive al lado del de filtros porque son la misma idea —acotar lo que
   * estás mirando—: uno quita filas y el otro, columnas.
   */
  describe('selector de columnas', () => {
    /** Abre el desplegable. Su menú se teleporta a <body>. */
    async function abrirColumnas(getByRole: ReturnType<typeof renderGrid>['getByRole']) {
      await fireEvent.click(getByRole('button', { name: 'Columnas' }))
    }

    const casillas = () =>
      Array.from(document.querySelectorAll('.base-data-grid-columns .base-checkbox')).map((l) => ({
        texto: l.textContent?.trim(),
        marcada: (l.querySelector('input') as HTMLInputElement).checked,
        bloqueada: (l.querySelector('input') as HTMLInputElement).disabled,
      }))

    const cabeceras = (container: Element) =>
      Array.from(container.querySelectorAll('.head .th-label')).map((th) => th.textContent?.trim())

    /** Deja guardadas, por tabla, las columnas que ya estuvieran escondidas. */
    function entrarCon(hiddenByGrid: Record<string, string[]> = {}) {
      for (const [gridId, hidden] of Object.entries(hiddenByGrid)) {
        localStorage.setItem(`base-data-grid:${gridId}:hidden`, JSON.stringify(hidden))
      }
    }

    beforeEach(() => {
      localStorage.clear()
    })

    // Apagado por defecto: en una tabla de tres columnas el botón es ruido.
    it('no sale si la tabla no lo pide', () => {
      const { queryByRole } = renderGrid()

      expect(queryByRole('button', { name: 'Columnas' })).toBeNull()
    })

    it('lista todas las columnas, en el orden de la tabla y todas marcadas', async () => {
      const { getByRole } = renderGrid({ columnPicker: true })

      await abrirColumnas(getByRole)

      expect(casillas().map((c) => c.texto)).toEqual(['Nombre', 'Email'])
      expect(casillas().every((c) => c.marcada)).toBe(true)
    })

    it('desmarcar una columna la quita de la tabla', async () => {
      const { getByRole, container, queryByText } = renderGrid({ columnPicker: true })
      await abrirColumnas(getByRole)

      await fireEvent.click(document.querySelectorAll('.base-data-grid-columns input')[1])

      expect(cabeceras(container)).toEqual(['Nombre'])
      // Y con ella se van sus celdas, no solo la cabecera.
      expect(queryByText('ana@x.com')).toBeNull()
      expect(queryByText('Ana')).toBeTruthy()
    })

    it('lo dice en el contador del botón, como los filtros', async () => {
      const { getByRole } = renderGrid({ columnPicker: true })
      await abrirColumnas(getByRole)

      await fireEvent.click(document.querySelectorAll('.base-data-grid-columns input')[1])

      expect(getByRole('button', { name: /Columnas/ }).textContent).toContain('1')
    })

    // Una tabla sin columnas no es una tabla vacía: es una pantalla rota que hay
    // que arreglar desde el mismo sitio que la rompió.
    it('la última que queda no se puede quitar', async () => {
      const { getByRole, container } = renderGrid({ columnPicker: true })
      await abrirColumnas(getByRole)

      await fireEvent.click(document.querySelectorAll('.base-data-grid-columns input')[1])

      expect(casillas()[0].bloqueada).toBe(true)
      await fireEvent.click(document.querySelectorAll('.base-data-grid-columns input')[0])
      expect(cabeceras(container)).toEqual(['Nombre'])
    })

    it('"Mostrar todas" las devuelve', async () => {
      const { getByRole, container } = renderGrid({ columnPicker: true })
      await abrirColumnas(getByRole)
      await fireEvent.click(document.querySelectorAll('.base-data-grid-columns input')[1])
      expect(cabeceras(container)).toEqual(['Nombre'])

      await fireEvent.click(screen.getByRole('button', { name: 'Mostrar todas' }))

      expect(cabeceras(container)).toEqual(['Nombre', 'Email'])
    })

    // Esconder es de la vista, no de los datos: el buscador sigue trabajando
    // sobre las filas enteras.
    it('el buscador sigue mirando una columna escondida', async () => {
      const { getByRole, container } = renderGrid({
        columnPicker: true,
        searchable: true,
        searchAccessor: ['nombre', 'email'],
      })
      await abrirColumnas(getByRole)
      await fireEvent.click(document.querySelectorAll('.base-data-grid-columns input')[1])

      await fireEvent.update(container.querySelector('.search input')!, 'bruno@x.com')

      expect(container.querySelectorAll('.row')).toHaveLength(1)
    })

    /** La elección se recuerda en `localStorage`, por tabla. */
    describe('con gridId', () => {
      it('arranca con lo que se eligió la última vez', () => {
        entrarCon({ clientes: ['email'] })

        const { container } = renderGrid({ columnPicker: true, gridId: 'clientes' })

        expect(cabeceras(container)).toEqual(['Nombre'])
      })

      it('guarda la elección', async () => {
        const { getByRole } = renderGrid({ columnPicker: true, gridId: 'clientes' })
        await abrirColumnas(getByRole)
        await fireEvent.click(document.querySelectorAll('.base-data-grid-columns input')[1])

        expect(JSON.parse(localStorage.getItem('base-data-grid:clientes:hidden')!)).toEqual([
          'email',
        ])
      })

      // Sin id el botón funciona igual; lo único que se pierde es el recuerdo.
      it('sin gridId no se guarda nada', async () => {
        const { getByRole, container } = renderGrid({ columnPicker: true })
        await abrirColumnas(getByRole)
        await fireEvent.click(document.querySelectorAll('.base-data-grid-columns input')[1])

        expect(localStorage.length).toBe(0)
        expect(cabeceras(container)).toEqual(['Nombre'])
      })

      // Al quitar una columna del código, su clave se queda guardada. No puede
      // molestar a nadie.
      it('una columna guardada que ya no existe no molesta', () => {
        entrarCon({ clientes: ['columna-que-ya-no-esta'] })

        const { container } = renderGrid({ columnPicker: true, gridId: 'clientes' })

        expect(cabeceras(container)).toEqual(['Nombre', 'Email'])
      })

      // Dos tablas en la misma pantalla no comparten preferencias.
      it('cada tabla lleva la suya', () => {
        entrarCon({ clientes: ['email'], pedidos: [] })

        const clientes = renderGrid({ columnPicker: true, gridId: 'clientes' })
        const pedidos = renderGrid({ columnPicker: true, gridId: 'pedidos' })

        expect(cabeceras(clientes.container)).toEqual(['Nombre'])
        expect(cabeceras(pedidos.container)).toEqual(['Nombre', 'Email'])
      })

      it('un valor guardado que no es una lista se ignora', () => {
        localStorage.setItem('base-data-grid:clientes:hidden', '{roto')

        const { container } = renderGrid({ columnPicker: true, gridId: 'clientes' })

        expect(cabeceras(container)).toEqual(['Nombre', 'Email'])
      })
    })

    /**
     * **Lo que se ve mientras nadie elija nada.**
     *
     * Una tabla de trece columnas no se lee: se lee la primera, la última, y el
     * resto es un acordeón de texto cortado. Por eso cada tabla marca como
     * `secundaria` lo que no hace falta para el trabajo del día, y eso nace
     * escondido — a un clic de distancia, no perdido.
     */
    describe('columnas de fábrica', () => {
      const conSecundaria = [
        { key: 'nombre', label: 'Nombre' },
        { key: 'email', label: 'Email', secondary: true },
      ]

      it('una columna secundaria no se ve de entrada', () => {
        const { container } = renderGrid({ columns: conSecundaria, columnPicker: true })

        expect(cabeceras(container)).toEqual(['Nombre'])
      })

      // Escondida no es perdida: el botón la lista, desmarcada, y la devuelve.
      it('está en el panel, desmarcada, y se recupera de un clic', async () => {
        const { container, getByRole } = renderGrid({ columns: conSecundaria, columnPicker: true })

        await abrirColumnas(getByRole)
        // "Nombre" sale bloqueada porque es la única que queda a la vista: una
        // tabla sin columnas no es una tabla vacía, es una pantalla rota.
        expect(casillas()).toEqual([
          { texto: 'Nombre', marcada: true, bloqueada: true },
          { texto: 'Email', marcada: false, bloqueada: false },
        ])

        await fireEvent.click(document.querySelectorAll('.base-data-grid-columns input')[1])
        expect(cabeceras(container)).toEqual(['Nombre', 'Email'])
      })

      /**
       * Sin el botón de columnas no se esconde nada.
       *
       * Sería perder el dato: no habría ni forma de enterarse de que existe, ni
       * de sacarlo. La marca solo vale donde hay cómo deshacerla.
       */
      it('sin el botón de columnas no se respeta', () => {
        const { container } = renderGrid({ columns: conSecundaria })

        expect(cabeceras(container)).toEqual(['Nombre', 'Email'])
      })

      // Quien ya eligió, eligió: su lista manda aunque la tabla cambie de idea.
      it('la elección de la persona gana a las de fábrica', () => {
        entrarCon({ citas: ['nombre'] })

        const { container } = renderGrid({
          columns: conSecundaria,
          columnPicker: true,
          gridId: 'citas',
        })

        expect(cabeceras(container)).toEqual(['Email'])
      })

      /**
       * Y "las quiero todas" también es elegir.
       *
       * Es el caso que obliga a distinguir "no ha tocado nada" de "eligió no
       * esconder ninguna": las dos cosas son una lista vacía. Sin separarlas,
       * pulsar "Mostrar todas" duraría hasta recargar la pantalla y las
       * secundarias volverían a esconderse solas.
       */
      it('"Mostrar todas" sobrevive a volver a entrar', () => {
        entrarCon({ citas: [] })

        const { container } = renderGrid({
          columns: conSecundaria,
          columnPicker: true,
          gridId: 'citas',
        })

        expect(cabeceras(container)).toEqual(['Nombre', 'Email'])
      })

      // Sin `gridId` la elección no se guarda, pero mientras dure la pantalla
      // manda igual: lo que se acaba de pedir no puede deshacerse solo.
      it('sin gridId, mostrarla dura lo que la pantalla', async () => {
        const { container, getByRole } = renderGrid({ columns: conSecundaria, columnPicker: true })

        await abrirColumnas(getByRole)
        await fireEvent.click(getByRole('button', { name: 'Mostrar todas' }))

        expect(cabeceras(container)).toEqual(['Nombre', 'Email'])
      })
    })
  })

  it('pinta una fila por registro con sus valores', () => {
    const { getByText, getAllByRole } = renderGrid()
    expect(getByText('Ana')).toBeTruthy()
    expect(getByText('bruno@x.com')).toBeTruthy()
    // cabecera + 3 filas de datos
    expect(getAllByRole('row')).toHaveLength(4)
  })

  it('el pie cuenta las filas; con #footer, lo pone la vista (el total de una factura)', () => {
    const { unmount } = renderGrid()
    expect(document.querySelector('.footer')?.textContent).toMatch(/3/)
    unmount()
    render(BaseDataGrid, {
      props: { columns, rows, rowKey: 'id' },
      slots: {
        footer: ({ rows: filas }: { rows: Row[] }) => h('strong', `Total de ${filas.length}`),
      },
    })
    expect(document.querySelector('.footer')?.textContent).toBe('Total de 3')
  })

  it('muestra el estado vacío cuando no hay filas', () => {
    const { getByText, queryAllByRole } = renderGrid({ rows: [] })
    expect(getByText('No hay datos para mostrar.')).toBeTruthy()
    expect(queryAllByRole('row')).toHaveLength(0)
  })

  it('muestra el estado de carga y no las filas', () => {
    const { getByRole, queryByText } = renderGrid({ loading: true })
    // El estado de carga se anuncia por rol, no por un texto concreto: lo que
    // se ve es la rejilla en esqueleto.
    expect(getByRole('status')).toBeTruthy()
    expect(queryByText('Ana')).toBeNull()
  })

  // El esqueleto replica la rejilla real para que la página no salte al llegar
  // los datos: mismas cabeceras, mismo nº de columnas, y filas de relleno.
  it('durante la carga mantiene las cabeceras reales', () => {
    const { getByRole } = renderGrid({ loading: true })

    expect(getByRole('columnheader', { name: 'Nombre' })).toBeTruthy()
  })

  it('durante la carga pinta seis filas de esqueleto', () => {
    const { container } = renderGrid({ loading: true })

    expect(container.querySelectorAll('.row')).toHaveLength(6)
    expect(container.querySelectorAll('.base-skeleton').length).toBeGreaterThan(0)
  })

  it('las filas de esqueleto no son clicables', async () => {
    // Pinchar un hueco vacío no lleva a ningún sitio; dejarlo clicable invita
    // a un error de navegación.
    const { container } = renderGrid({ loading: true })
    const fila = container.querySelector('.row')!

    expect(fila.className).not.toContain('row--clickable')
    expect(container.querySelector('.table--loading')).toBeTruthy()
  })

  it('el buscador filtra las filas visibles', async () => {
    const { getByRole, queryByText } = renderGrid({
      searchable: true,
      searchAccessor: 'nombre',
    })
    await fireEvent.update(getByRole('searchbox'), 'car')

    expect(queryByText('Carla')).toBeTruthy()
    expect(queryByText('Ana')).toBeNull()
    expect(queryByText('Bruno')).toBeNull()
  })

  it('emite row-click con la fila al hacer click', async () => {
    const { getAllByRole, emitted } = renderGrid()
    const dataRows = getAllByRole('row').slice(1) // saltar la cabecera
    await fireEvent.click(dataRows[0])

    expect(emitted()['row-click']?.[0]).toEqual([rows[0]])
  })

  it('marcar la cabecera selecciona todas las filas visibles', async () => {
    const { getAllByRole, emitted } = renderGrid({ selectable: true })
    const checkboxes = getAllByRole('checkbox')
    await fireEvent.click(checkboxes[0]) // "seleccionar todo"

    const ev = emitted<unknown[]>()['update:selected']
    expect(ev).toBeTruthy()
    expect(ev?.[0][0] as unknown[]).toHaveLength(3)
  })

  it('marcar una fila emite solo esa fila', async () => {
    const { getAllByRole, emitted } = renderGrid({ selectable: true })
    const checkboxes = getAllByRole('checkbox')
    await fireEvent.click(checkboxes[1]) // primera fila de datos

    const selected = emitted<unknown[]>()['update:selected']?.[0][0] as Row[]
    expect(selected).toHaveLength(1)
    expect(selected[0].id).toBe('1')
  })

  /**
   * **Marcar filas para hacerles algo a todas.**
   *
   * La tabla marca y cuenta; lo que se hace con lo marcado es de cada pantalla y
   * entra por el hueco `bulk-actions` — borrar veinte plantillas no se parece en
   * nada a reasignar veinte visitas, y el grid no tiene por qué saber de
   * ninguna de las dos.
   *
   * Apagado por defecto: una tabla que no ofrece nada masivo no gana nada
   * poniendo una casilla delante de cada fila.
   */
  describe('selección múltiple', () => {
    const marcarFila = async (i: number) => {
      await fireEvent.click(screen.getAllByRole('checkbox')[i + 1])
    }

    it('sin `selectable` no hay ninguna casilla', () => {
      const { queryAllByRole } = renderGrid()

      expect(queryAllByRole('checkbox')).toHaveLength(0)
    })

    it('con `selectable` hay una por fila más la de la cabecera', () => {
      const { getAllByRole } = renderGrid({ selectable: true })

      expect(getAllByRole('checkbox')).toHaveLength(rows.length + 1)
    })

    // La barra tapa la cabecera al haber selección: mientras estás decidiendo qué
    // hacer con lo marcado, ordenar por columna no es lo que quieres.
    it('al marcar aparece la barra con la cuenta, y dice cuántas son', async () => {
      const { container } = renderGrid({ selectable: true })
      expect(container.querySelector('.bulk-bar')).toBeNull()

      await marcarFila(0)

      expect(container.querySelector('.bulk-bar')).toBeTruthy()
      expect(container.querySelector('.bulk-count')?.textContent).toContain('1')
      expect(container.querySelector('.head')).toBeNull()
    })

    it('la acción de la pantalla recibe las filas marcadas', async () => {
      const { getByTestId } = render(BaseDataGrid, {
        props: { columns, rows, rowKey: 'id', selectable: true },
        slots: {
          'bulk-actions': (params: { rows: Row[] }) =>
            h('span', { 'data-testid': 'marcadas' }, params.rows.map((r) => r.id).join(',')),
        },
      })

      await marcarFila(0)
      await marcarFila(2)

      expect(getByTestId('marcadas').textContent).toBe('1,3')
    })

    it('la X de la barra deja la selección a cero', async () => {
      const { container, getByLabelText, emitted } = renderGrid({ selectable: true })
      await marcarFila(0)

      await fireEvent.click(getByLabelText('Quitar la selección'))

      expect(container.querySelector('.bulk-bar')).toBeNull()
      expect(emitted<unknown[]>()['update:selected']?.at(-1)?.[0]).toEqual([])
    })

    // Ni todas ni ninguna: la casilla de la cabecera lo dice sin tener que
    // contar filas.
    it('con algunas marcadas, la de la cabecera queda a medias', async () => {
      renderGrid({ selectable: true })
      await marcarFila(0)

      const cabecera = screen.getAllByRole('checkbox')[0] as HTMLInputElement
      expect(cabecera.indeterminate).toBe(true)
      expect(cabecera.checked).toBe(false)
    })

    /**
     * Seleccionar todo es **lo que se está viendo**, no lo que hay detrás.
     *
     * Con un filtro puesto o en la página 2, "todas" son las de delante. Marcar
     * sin querer las mil de detrás del filtro y darle a borrar es un accidente
     * que no se deshace.
     */
    it('"todas" son las filas visibles, no las filtradas fuera', async () => {
      const { getByPlaceholderText, getAllByRole, emitted } = renderGrid({
        selectable: true,
        searchable: true,
        searchPlaceholder: 'Buscar',
        searchAccessor: 'nombre',
      })

      await fireEvent.update(getByPlaceholderText('Buscar'), 'Ana')
      await fireEvent.click(getAllByRole('checkbox')[0])

      const selected = emitted<unknown[]>()['update:selected']?.at(-1)?.[0] as Row[]
      expect(selected.map((r) => r.id)).toEqual(['1'])
    })

    /**
     * Lo marcado que el buscador deja fuera de la vista no cuenta para la
     * cabecera ni se pierde al pulsarla (INF-934, como INF-933 en Personal). Este
     * grid no pagina: lo que cambia lo que se ve es el buscador.
     */
    describe('con lo marcado fuera de la vista (INF-934)', () => {
      const FILAS: Row[] = Array.from({ length: 30 }, (_, i) => ({
        id: String(i + 1),
        nombre: i < 25 ? `Ana ${i + 1}` : `Bruno ${i + 1}`,
        email: `p${i + 1}@x.com`,
      }))

      /** El grid con `v-model:selected` de verdad, para ver lo que queda marcado. */
      function montarConSeleccion() {
        const marcadas = ref<Row[]>([])
        const Envoltorio = defineComponent(
          () => () =>
            h(BaseDataGrid, {
              columns,
              rows: FILAS,
              rowKey: 'id',
              selectable: true,
              searchable: true,
              searchPlaceholder: 'Buscar',
              searchAccessor: 'nombre',
              selected: marcadas.value,
              'onUpdate:selected': (filas: unknown[]) => (marcadas.value = filas as Row[]),
            })
        )
        const vista = render(Envoltorio)
        const casillas = () => vista.getAllByRole('checkbox') as HTMLInputElement[]
        const cabecera = () => casillas()[0]
        const filas = () => casillas().slice(1)
        const ids = () => marcadas.value.map((f) => Number(f.id)).sort((a, b) => a - b)
        const buscar = (texto: string) =>
          fireEvent.update(vista.getByPlaceholderText('Buscar'), texto)
        return { cabecera, filas, ids, buscar }
      }

      it('5 marcadas de 25 y 5 a la vista: la cabecera no sale marcada ni borra nada', async () => {
        const { cabecera, filas, ids, buscar } = montarConSeleccion()
        await buscar('Ana')
        for (const casilla of filas().slice(0, 5)) await fireEvent.click(casilla)
        expect(ids()).toEqual([1, 2, 3, 4, 5])

        await buscar('Bruno')
        expect(filas()).toHaveLength(5)
        expect(cabecera().checked).toBe(false)

        // Pulsarla añade las que se ven a las de antes, y otra vez las quita sin tocar esas.
        await fireEvent.click(cabecera())
        expect(ids()).toEqual([1, 2, 3, 4, 5, 26, 27, 28, 29, 30])
        expect(cabecera().checked).toBe(true)
        await fireEvent.click(cabecera())
        expect(ids()).toEqual([1, 2, 3, 4, 5])
      })

      it('todas las que se ven no descartan lo marcado antes', async () => {
        const { cabecera, filas, ids, buscar } = montarConSeleccion()
        await buscar('Ana')
        await fireEvent.click(filas()[0])
        await buscar('Bruno')
        await fireEvent.click(cabecera())
        expect(ids()).toEqual([1, 26, 27, 28, 29, 30])

        await buscar('Ana')
        expect(cabecera().checked).toBe(false)
        await fireEvent.click(cabecera())
        expect(ids()).toEqual(FILAS.map((f) => Number(f.id)))
      })
    })
  })

  it('muestra el estado de error (no el vacío) y emite retry al reintentar', async () => {
    const { getByRole, getByText, queryByText, emitted } = renderGrid({
      rows: [],
      error: 'No se pudieron cargar los datos.',
    })

    expect(getByRole('alert')).toBeTruthy()
    expect(getByText('No se pudieron cargar los datos.')).toBeTruthy()
    // No cae en el estado vacío pese a no tener filas.
    expect(queryByText('No hay datos para mostrar.')).toBeNull()

    await fireEvent.click(getByRole('button', { name: 'Reintentar' }))
    expect(emitted().retry).toBeTruthy()
  })

  // ── Ordenación ────────────────────────────────────────────────────────────
  // Todas las columnas son ordenables por defecto: no hay que marcar nada.
  const sortColumns = [
    { key: 'nombre', label: 'Nombre' },
    { key: 'email', label: 'Email' },
  ]

  function nombresEnOrden(container: Element): string[] {
    return [...container.querySelectorAll('.row')].map(
      (r) => r.querySelector('.td-text')?.textContent?.trim() ?? ''
    )
  }

  // La cabecera se pide por rol y no por texto: el nombre de la columna sale
  // también en el selector de orden del modo tarjeta, así que un getByText
  // encontraría dos.
  function cabecera(container: Element, label: string): HTMLElement {
    const th = [...container.querySelectorAll('[role="columnheader"]')].find(
      (el) => el.textContent?.trim() === label
    )
    return th as HTMLElement
  }

  it('ordena por cualquier columna sin declarar nada', async () => {
    const unsorted = [
      { id: '1', nombre: 'Carla', email: 'c@x.com' },
      { id: '2', nombre: 'Ana', email: 'a@x.com' },
      { id: '3', nombre: 'Bruno', email: 'b@x.com' },
    ]
    const { container } = renderGrid({ rows: unsorted, columns: sortColumns })
    await fireEvent.click(cabecera(container, 'Nombre'))
    expect(nombresEnOrden(container)).toEqual(['Ana', 'Bruno', 'Carla'])
  })

  it('`sortable: false` desactiva la ordenación en esa columna', async () => {
    const unsorted = [
      { id: '1', nombre: 'Carla', email: 'c@x.com' },
      { id: '2', nombre: 'Ana', email: 'a@x.com' },
      { id: '3', nombre: 'Bruno', email: 'b@x.com' },
    ]
    const cols = [
      { key: 'nombre', label: 'Nombre', sortable: false },
      { key: 'email', label: 'Email' },
    ]
    const { container } = renderGrid({ rows: unsorted, columns: cols })
    const header = cabecera(container, 'Nombre')
    expect(header.getAttribute('aria-sort')).toBeNull()

    await fireEvent.click(header)
    expect(nombresEnOrden(container)).toEqual(['Carla', 'Ana', 'Bruno'])
  })

  it('clic en cabecera ordena asc, luego desc, luego restaura el orden original', async () => {
    const unsorted = [
      { id: '1', nombre: 'Carla', email: 'c@x.com' },
      { id: '2', nombre: 'Ana', email: 'a@x.com' },
      { id: '3', nombre: 'Bruno', email: 'b@x.com' },
    ]
    const { container } = renderGrid({
      rows: unsorted,
      columns: sortColumns,
    })

    expect(nombresEnOrden(container)).toEqual(['Carla', 'Ana', 'Bruno'])

    await fireEvent.click(cabecera(container, 'Nombre'))
    expect(nombresEnOrden(container)).toEqual(['Ana', 'Bruno', 'Carla'])

    await fireEvent.click(cabecera(container, 'Nombre'))
    expect(nombresEnOrden(container)).toEqual(['Carla', 'Bruno', 'Ana'])

    await fireEvent.click(cabecera(container, 'Nombre'))
    expect(nombresEnOrden(container)).toEqual(['Carla', 'Ana', 'Bruno'])
  })

  it('refleja el estado de orden en aria-sort de la cabecera', async () => {
    const { container } = renderGrid({ columns: sortColumns })
    const header = cabecera(container, 'Nombre')
    expect(header.getAttribute('aria-sort')).toBe('none')

    await fireEvent.click(header)
    expect(header.getAttribute('aria-sort')).toBe('ascending')

    await fireEvent.click(header)
    expect(header.getAttribute('aria-sort')).toBe('descending')
  })

  it('ordena numéricamente por un accessor de función', async () => {
    const numRows = [
      { id: '1', nombre: 'A', email: '', total: 100 },
      { id: '2', nombre: 'B', email: '', total: 9 },
      { id: '3', nombre: 'C', email: '', total: 30 },
    ]
    const cols = [
      { key: 'nombre', label: 'Nombre' },
      { key: 'total', label: 'Total', sortable: (r: { total: number }) => r.total },
    ]
    const { container } = renderGrid({
      rows: numRows,
      columns: cols,
    })
    await fireEvent.click(cabecera(container, 'Total'))
    expect(nombresEnOrden(container)).toEqual(['B', 'C', 'A'])
  })

  // ── Modo tarjeta (móvil y tablet) ─────────────────────────────────────────
  // El cambio de forma lo hace una container query, que jsdom no evalúa: aquí
  // se comprueba lo que el CSS necesita encontrar en el DOM para poder hacerlo.
  it('cada celda lleva el nombre de su columna para la vista de tarjeta', () => {
    const { container } = renderGrid()
    const fila = container.querySelector('.row')!
    const etiquetas = [...fila.querySelectorAll('.td')].map((td) => td.getAttribute('data-label'))

    expect(etiquetas).toEqual(['Nombre', 'Email'])
  })

  describe('columna principal y columnas fuera del móvil', () => {
    const conPrincipal = [
      { key: 'nombre', label: 'Nombre', primary: true },
      { key: 'email', label: 'Email' },
    ]

    function renderConAcciones(props: Record<string, unknown> = {}) {
      return render(BaseDataGrid, {
        props: { columns: conPrincipal, rows, rowKey: 'id', ...props },
        slots: { actions: () => h('button', { type: 'button' }, '⋮') },
      })
    }

    it('marca la celda principal y su fila para que la tarjeta la ponga de título', () => {
      const { container } = renderConAcciones()
      const fila = container.querySelector('.row')!

      expect(fila.classList.contains('row--with-primary')).toBe(true)
      const principales = [...fila.querySelectorAll('.td--primary')]
      expect(principales.map((td) => td.getAttribute('data-col'))).toEqual(['nombre'])
    })

    it('sin columna principal la fila no se marca', () => {
      const { container } = renderGrid()

      expect(container.querySelector('.row--with-primary')).toBeNull()
      expect(container.querySelector('.td--primary')).toBeNull()
    })

    it('si hay varias principales, vale la primera que se ve', () => {
      const { container } = renderGrid({
        columns: [
          { key: 'nombre', label: 'Nombre', primary: true },
          { key: 'email', label: 'Email', primary: true },
        ],
      })
      const fila = container.querySelector('.row')!

      expect([...fila.querySelectorAll('.td--primary')]).toHaveLength(1)
    })

    it('con selección, la fila lo dice para que la casilla quede encima del título', () => {
      const { container } = renderConAcciones({ selectable: true })

      expect(container.querySelector('.row.row--with-check')).toBeTruthy()
    })

    it('también el esqueleto de carga lleva la marca', () => {
      const { container } = renderConAcciones({ loading: true })

      expect(container.querySelector('.table--loading .row--with-primary')).toBeTruthy()
      expect(container.querySelector('.table--loading .td--primary')).toBeTruthy()
    })

    it('`mobile: false` marca la celda para que la tarjeta no la pinte, y la tabla sí', () => {
      const { container, getByRole } = renderGrid({
        columns: [
          { key: 'nombre', label: 'Nombre' },
          { key: 'email', label: 'Email', mobile: false },
        ],
      })
      const fila = container.querySelector('.row')!

      expect(fila.querySelector('[data-col="email"]')!.classList).toContain('td--no-mobile')
      expect(fila.querySelector('[data-col="nombre"]')!.classList).not.toContain('td--no-mobile')
      // En la tabla sigue: cabecera y valor.
      expect(getByRole('columnheader', { name: 'Email' })).toBeTruthy()
      expect(fila.textContent).toContain('ana@x.com')
    })
  })

  describe('barra de herramientas', () => {
    it('sin filas de origen no se pinta', () => {
      const { container } = renderGrid({ rows: [], searchable: true, filters: filtroNombre })

      expect(container.querySelector('.toolbar')).toBeNull()
    })

    it('mientras carga sí, aunque aún no haya filas', () => {
      const { container } = renderGrid({ rows: [], loading: true, searchable: true })

      expect(container.querySelector('.toolbar')).toBeTruthy()
    })

    it('con filas que el buscador deja fuera sigue ahí, para poder deshacerlo', async () => {
      const { container, getByRole } = renderGrid({ searchable: true })

      await fireEvent.update(getByRole('searchbox'), 'zzz')

      expect(container.querySelector('.toolbar')).toBeTruthy()
    })

    it('Filtros y Columnas se nombran sin depender de su texto, que en tarjeta se apaga', () => {
      const { container } = renderGrid({ filters: filtroNombre, columnPicker: true })
      const filtros = container.querySelector('.toolbar > .filter-button')!
      const columnas = container.querySelector('.toolbar .columns-dropdown')!

      expect(filtros.getAttribute('aria-label')).toBe('Filtros')
      expect(filtros.getAttribute('title')).toBe('Filtros')
      expect(columnas.getAttribute('title')).toBe('Columnas')
      expect(columnas.querySelector('button')!.getAttribute('aria-label')).toBe('Columnas')
    })

    it('el nombre accesible de Filtros lleva cuántos hay puestos', () => {
      const { container } = renderGrid({
        filters: filtroNombre,
        filterValues: { nombre: 'Ana' },
      })

      expect(container.querySelector('.toolbar > .filter-button')!.getAttribute('aria-label')).toBe(
        'Filtros (1)'
      )
    })
  })

  it('el reparto de columnas viaja como custom property, no como estilo inline', () => {
    // Si fuese `grid-template-columns` en línea, el modo tarjeta no podría
    // sustituirlo sin !important.
    const { container } = renderGrid()
    const fila = container.querySelector('.row') as HTMLElement

    expect(fila.style.getPropertyValue('--grid-cols')).toBe('minmax(0, 1fr) minmax(0, 1fr)')
    expect(fila.style.gridTemplateColumns).toBe('')
  })

  it('el selector de orden de la toolbar ordena igual que la cabecera', async () => {
    const unsorted = [
      { id: '1', nombre: 'Carla', email: 'c@x.com' },
      { id: '2', nombre: 'Ana', email: 'a@x.com' },
      { id: '3', nombre: 'Bruno', email: 'b@x.com' },
    ]
    const { container, getByLabelText } = renderGrid({ rows: unsorted, columns: sortColumns })

    await fireEvent.update(nativeSelect(getByLabelText('Ordenar por')), 'nombre')
    expect(nombresEnOrden(container)).toEqual(['Ana', 'Bruno', 'Carla'])

    await fireEvent.click(getByLabelText('Orden ascendente'))
    expect(nombresEnOrden(container)).toEqual(['Carla', 'Bruno', 'Ana'])

    await fireEvent.update(nativeSelect(getByLabelText('Ordenar por')), '')
    expect(nombresEnOrden(container)).toEqual(['Carla', 'Ana', 'Bruno'])
  })

  it('el orden elegido en la toolbar se refleja en la cabecera, y al revés', async () => {
    const { container, getByLabelText } = renderGrid({ columns: sortColumns })

    await fireEvent.click(cabecera(container, 'Email'))
    expect(nativeSelect(getByLabelText('Ordenar por')).value).toBe('email')

    await fireEvent.update(nativeSelect(getByLabelText('Ordenar por')), 'nombre')
    expect(cabecera(container, 'Nombre').getAttribute('aria-sort')).toBe('ascending')
  })

  it('las columnas con sortable false no salen en el selector de orden', () => {
    const cols = [
      { key: 'nombre', label: 'Nombre', sortable: false },
      { key: 'email', label: 'Email' },
    ]
    const { getByLabelText } = renderGrid({ columns: cols })
    const opciones = [...nativeSelect(getByLabelText('Ordenar por')).options].map((o) => o.value)

    expect(opciones).toEqual(['', 'email'])
  })

  /** Paginación en cliente: se aplica después de filtrar y ordenar. */
  describe('paginación', () => {
    const manyRows = Array.from({ length: 60 }, (_, i) => ({
      id: String(i + 1),
      nombre: `Fila ${String(i + 1).padStart(2, '0')}`,
      email: `f${i + 1}@x.com`,
    }))

    it('pagina por defecto a pageSize y navega entre páginas', async () => {
      const { container, getByText, getByLabelText } = renderGrid({ rows: manyRows })
      expect(container.querySelectorAll('.row')).toHaveLength(25)
      expect(getByText('1–25 de 60')).toBeTruthy()

      await fireEvent.click(getByLabelText('Página siguiente'))
      expect(getByText('26–50 de 60')).toBeTruthy()

      await fireEvent.click(getByLabelText('Página siguiente'))
      expect(container.querySelectorAll('.row')).toHaveLength(10)
      expect(getByText('51–60 de 60')).toBeTruthy()
    })

    it('cambiar el tamaño de página reencuadra el rango', async () => {
      const { container, getByText, getByLabelText } = renderGrid({ rows: manyRows })
      await fireEvent.update(nativeSelect(getByLabelText('Filas por página')), '50')
      expect(container.querySelectorAll('.row')).toHaveLength(50)
      expect(getByText('1–50 de 60')).toBeTruthy()
    })

    it('no pagina si hay menos filas que el tamaño mínimo', () => {
      const { queryByText } = renderGrid({ rows })
      expect(queryByText('Filas por página')).toBeNull()
    })

    it('mantiene el orden aplicado al cambiar de página', async () => {
      const ordRows = manyRows.slice(0, 30)
      const { getByRole, getByLabelText, container } = renderGrid({ rows: ordRows })
      const nombre = () => getByRole('columnheader', { name: 'Nombre' })

      await fireEvent.click(nombre()) // asc
      await fireEvent.click(nombre()) // desc
      const firstNames = () =>
        [...container.querySelectorAll('.row')].map(
          (r) => r.querySelector('.td-text')?.textContent?.trim() ?? ''
        )
      expect(firstNames()[0]).toBe('Fila 30')

      // Página 2: sigue el mismo orden descendente, no vuelve al natural.
      await fireEvent.click(getByLabelText('Página siguiente'))
      expect(firstNames()).toEqual(['Fila 05', 'Fila 04', 'Fila 03', 'Fila 02', 'Fila 01'])
    })

    it('«seleccionar todo» marca solo la página que se ve', async () => {
      const { getAllByRole, emitted } = renderGrid({ rows: manyRows, selectable: true })
      await fireEvent.click(getAllByRole('checkbox', { name: 'Seleccionar lo que se ve' })[0])
      const events = emitted<[Row[]]>()['update:selected']
      expect(events.at(-1)?.[0]).toHaveLength(25)
    })
  })

  it('`width` con un número plano reparte como `flex`, no como ancho fijo', () => {
    const { container } = renderGrid({
      columns: [
        { key: 'nombre', label: 'Nombre', width: '3' },
        { key: 'email', label: 'Email', width: '120px' },
      ],
    })
    const row = container.querySelector('.row') as HTMLElement
    expect(row.style.getPropertyValue('--grid-cols')).toBe('minmax(0, 3fr) 120px')
  })
})
