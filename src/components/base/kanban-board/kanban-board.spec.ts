import { fireEvent, render, within } from '@testing-library/vue'
import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import KanbanBoard from './kanban-board.vue'

interface Card {
  id: string
  estado: 'todo' | 'done'
  titulo: string
}

const columns = [
  { key: 'todo', label: 'Por hacer' },
  { key: 'done', label: 'Hecho' },
] as const

const items: Card[] = [
  { id: '1', estado: 'todo', titulo: 'Tarea 1' },
  { id: '2', estado: 'todo', titulo: 'Tarea 2' },
  { id: '3', estado: 'done', titulo: 'Tarea 3' },
]

interface KanbanBoardTestProps {
  columns: {
    key: string
    label: string
    detail?: string
    variant?: 'success' | 'danger'
    removable?: boolean
  }[]
  items: Card[]
  columnKey: (item: Card) => Card['estado']
  itemId: (item: Card) => string
  emptyText?: string
  card?: boolean
  stats?: { label: string; value: string | number; variant?: 'success' | 'danger' }[]
  draggable?: boolean
  selectorLabel?: string
}

function renderBoard(
  props: Partial<KanbanBoardTestProps> = {},
  extraSlots: Record<string, string> = {}
) {
  return render(KanbanBoard as unknown as new () => { $props: KanbanBoardTestProps }, {
    props: {
      columns: [...columns],
      items,
      columnKey: (item: Card) => item.estado,
      itemId: (item: Card) => item.id,
      ...props,
    },
    slots: {
      default: '<template #default="{ item }">{{ item.titulo }}</template>',
      ...extraSlots,
    },
  })
}

describe('KanbanBoard', () => {
  it('agrupa los items por columna y muestra el contador', () => {
    const { getAllByText } = renderBoard()
    expect(getAllByText('Por hacer')[0]).toBeTruthy()
    expect(getAllByText('2')[0]).toBeTruthy() // contador de "Por hacer"
    expect(getAllByText('1')[0]).toBeTruthy() // contador de "Hecho"
  })

  it('renderiza el slot con el item de cada tarjeta', () => {
    const { getByText } = renderBoard()
    expect(getByText('Tarea 1')).toBeTruthy()
    expect(getByText('Tarea 2')).toBeTruthy()
    expect(getByText('Tarea 3')).toBeTruthy()
  })

  it('muestra el texto vacío cuando una columna no tiene items', () => {
    const { getByText } = renderBoard({
      items: [{ id: '1', estado: 'todo', titulo: 'Solo esta' }],
      emptyText: 'Sin tareas',
    })
    expect(getByText('Sin tareas')).toBeTruthy()
  })

  it('emite item-click con el item al pulsar una tarjeta', async () => {
    const { getByText, emitted } = renderBoard()
    await fireEvent.click(getByText('Tarea 1'))
    expect(emitted()['item-click']?.[0]).toEqual([items[0]])
  })

  it('emite move-item con el id arrastrado y la columna destino al soltar', async () => {
    // jsdom no implementa DataTransfer; el componente guarda el id arrastrado
    // en una variable interna (draggingId) que no depende de dataTransfer,
    // así que basta con disparar dragstart/drop sin él.
    const { getByText, container, emitted } = renderBoard()

    const card = getByText('Tarea 1').closest('.item') as HTMLElement
    await fireEvent.dragStart(card)

    const cols = container.querySelectorAll('.col-body')
    const doneColumnBody = cols[1] as HTMLElement // "Hecho"
    await fireEvent.drop(doneColumnBody)

    expect(emitted()['move-item']?.[0]).toEqual(['1', 'done'])
  })

  it('no emite move-item si se suelta sin haber arrastrado nada', async () => {
    const { container, emitted } = renderBoard()
    const cols = container.querySelectorAll('.col-body')

    await fireEvent.drop(cols[1] as HTMLElement)

    expect(emitted()['move-item']).toBeUndefined()
  })

  it('cada columna filtra únicamente sus propios items', () => {
    const { container } = renderBoard()
    const cols = container.querySelectorAll('.col')
    const todoCol = within(cols[0] as HTMLElement)
    const doneCol = within(cols[1] as HTMLElement)

    expect(todoCol.getByText('Tarea 1')).toBeTruthy()
    expect(todoCol.getByText('Tarea 2')).toBeTruthy()
    expect(() => todoCol.getByText('Tarea 3')).toThrow()

    expect(doneCol.getByText('Tarea 3')).toBeTruthy()
    expect(() => doneCol.getByText('Tarea 1')).toThrow()
  })

  it('aplica la clase de tarjeta a los items cuando card está activo', () => {
    const { container } = renderBoard({ card: true })
    expect(container.querySelectorAll('.item--card').length).toBe(items.length)
  })

  it('pinta la columna con su variante terminal', () => {
    const { container } = renderBoard({
      columns: [
        { key: 'todo', label: 'Por hacer' },
        { key: 'done', label: 'Hecho', variant: 'success' },
      ],
    })
    const cols = container.querySelectorAll('.col')
    expect((cols[1] as HTMLElement).classList.contains('col--success')).toBe(true)
  })

  it('renderiza la barra de métricas cuando se pasan stats', () => {
    const { getByText } = renderBoard({
      stats: [
        { label: 'Total', value: 3 },
        { label: 'Hechas', value: 1, variant: 'success' },
      ],
    })
    expect(getByText('Total')).toBeTruthy()
    expect(getByText('Hechas')).toBeTruthy()
  })

  it('renderiza el slot de acciones por cada item', () => {
    const { getAllByText } = renderBoard(
      {},
      { actions: '<template #actions="{ item }"><button>Cerrar {{ item.id }}</button></template>' }
    )
    expect(getAllByText(/Cerrar/).length).toBe(items.length)
  })

  it('no propaga el click de las acciones al item (no emite item-click)', async () => {
    const { getAllByText, emitted } = renderBoard(
      {},
      { actions: '<template #actions="{ item }"><button>Cerrar {{ item.id }}</button></template>' }
    )
    await fireEvent.click(getAllByText(/Cerrar/)[0] as HTMLElement)
    expect(emitted()['item-click']).toBeUndefined()
  })

  it('solo muestra el botón de ocultar en columnas removable', () => {
    const { container } = renderBoard({
      columns: [
        { key: 'todo', label: 'Por hacer' },
        { key: 'done', label: 'Hecho', variant: 'success', removable: true },
      ],
    })
    const botones = container.querySelectorAll('.col-hide')
    expect(botones.length).toBe(1)
  })

  it('emite remove-column con la key al pulsar el botón de ocultar', async () => {
    const { container, emitted } = renderBoard({
      columns: [
        { key: 'todo', label: 'Por hacer' },
        { key: 'done', label: 'Hecho', variant: 'success', removable: true },
      ],
    })
    await fireEvent.click(container.querySelector('.col-hide') as HTMLElement)
    expect(emitted()['remove-column']?.[0]).toEqual(['done'])
  })

  it('con draggable a false las tarjetas no se arrastran ni emiten move-item', async () => {
    const { getByText, container, emitted } = renderBoard({ draggable: false })
    const card = getByText('Tarea 1').closest('.item') as HTMLElement
    expect(card.getAttribute('draggable')).toBeNull()

    await fireEvent.dragStart(card)
    await fireEvent.drop(container.querySelectorAll('.col-body')[1] as HTMLElement)

    expect(emitted()['move-item']).toBeUndefined()
  })

  it('pinta el detalle de la columna bajo su nombre', () => {
    const { getByText } = renderBoard({
      columns: [
        { key: 'todo', label: 'Por hacer', detail: '2 sin responsable' },
        { key: 'done', label: 'Hecho' },
      ],
    })

    expect(getByText('2 sin responsable').classList.contains('col-detail')).toBe(true)
  })

  it('el nombre y el detalle de la columna llevan su texto entero en el title', () => {
    // Van en una línea con elipsis: en una columna de 168 px un nombre largo
    // se corta, y el title es lo que deja leerlo.
    const { container } = renderBoard({
      columns: [
        { key: 'todo', label: '2 · En preparación – Revisado', detail: '2 sin responsable' },
        { key: 'done', label: 'Hecho' },
      ],
    })
    const header = container.querySelector('.col-header')!

    expect(header.querySelector('.col-name')!.getAttribute('title')).toBe(
      '2 · En preparación – Revisado'
    )
    expect(header.querySelector('.col-detail')!.getAttribute('title')).toBe('2 sin responsable')
  })

  /**
   * El reparto del ancho lo hace el CSS, que jsdom no maqueta: se lee la hoja
   * y se mira que las reglas que hacen caber seis columnas a 1366 sigan ahí.
   */
  describe('columnas que se reparten el ancho', () => {
    // Por `fs` y no con `?raw`: en vitest el CSS se sustituye por vacío.
    const css = readFileSync(join(__dirname, 'kanban-board.css'), 'utf8')

    /** El cuerpo de la primera regla `.col {` de la hoja (la del tablero ancho). */
    function columnRule() {
      const start = css.indexOf('.col {')
      return css.slice(start, css.indexOf('}', start))
    }

    it('crecen a partes iguales con un mínimo de 168 px', () => {
      expect(columnRule()).toMatch(/flex: 1 1 0;/)
      expect(columnRule()).toMatch(/min-width: 168px;/)
    })

    it('una columna vacía mide 160 px de alto, no 400', () => {
      expect(columnRule()).toMatch(/min-height: 160px;/)
    })

    it('la cabecera va en frase, sin versalitas', () => {
      expect(css).not.toMatch(/text-transform: uppercase/)
    })
  })

  // En el móvil las columnas no caben a la vez: una tira con todas y debajo
  // solo la elegida. Qué se ve lo decide el CSS por el ancho del tablero; aquí
  // se mira qué columna queda marcada como la activa.
  describe('tira de columnas (móvil)', () => {
    const three = [
      { key: 'todo', label: '1 · Por hacer' },
      { key: 'doing', label: '2 · Haciendo' },
      { key: 'done', label: '3 · Hecho' },
    ]
    const withDoing: Card[] = [
      { id: '1', estado: 'doing' as Card['estado'], titulo: 'Tarea 1' },
      { id: '2', estado: 'done', titulo: 'Tarea 2' },
    ]
    const active = (container: Element) =>
      container.querySelector('.col--active .col-name')?.textContent

    it('lista todas las columnas con cuántos hay en cada una', () => {
      const { getByRole } = renderBoard({ selectorLabel: 'Fases' })

      const strip = getByRole('tablist', { name: 'Fases' })
      const tabs = within(strip).getAllByRole('tab')
      const nameAndCount = tabs.map((tab) => [
        tab.querySelector('.strip-name')?.textContent,
        tab.querySelector('.strip-count')?.textContent,
      ])
      expect(nameAndCount).toEqual([
        ['Por hacer', '2'],
        ['Hecho', '1'],
      ])
    })

    it('arranca en la primera columna que tiene algo, no en una vacía', () => {
      const { getByRole, container } = renderBoard({ columns: three, items: withDoing })

      expect(getByRole('tab', { selected: true }).textContent).toContain('2 · Haciendo')
      expect(active(container)).toBe('2 · Haciendo')
    })

    it('se salta a cualquier columna de un toque', async () => {
      const { getByRole, container } = renderBoard({ columns: three, items: withDoing })

      await fireEvent.click(getByRole('tab', { name: /Hecho/ }))

      expect(getByRole('tab', { selected: true }).textContent).toContain('3 · Hecho')
      expect(active(container)).toBe('3 · Hecho')
      // Solo una a la vez.
      expect(container.querySelectorAll('.col--active')).toHaveLength(1)
    })

    it('deslizar a la izquierda pasa a la siguiente y a la derecha a la anterior', async () => {
      const { container } = renderBoard({ columns: three, items: withDoing })
      const board = container.querySelector('.board')!
      const swipe = async (from: number, to: number, y = 0) => {
        await fireEvent.touchStart(board, { touches: [{ clientX: from, clientY: 100 }] })
        await fireEvent.touchEnd(board, {
          changedTouches: [{ clientX: to, clientY: 100 + y }],
        })
      }

      await swipe(300, 100)
      expect(active(container)).toBe('3 · Hecho')

      // En la última no hay siguiente: se queda.
      await swipe(300, 100)
      expect(active(container)).toBe('3 · Hecho')

      await swipe(100, 300)
      expect(active(container)).toBe('2 · Haciendo')
    })

    it('bajar la lista con el dedo algo torcido no cambia de columna', async () => {
      const { container } = renderBoard({ columns: three, items: withDoing })
      const board = container.querySelector('.board')!

      await fireEvent.touchStart(board, { touches: [{ clientX: 200, clientY: 100 }] })
      await fireEvent.touchEnd(board, { changedTouches: [{ clientX: 140, clientY: 400 }] })

      expect(active(container)).toBe('2 · Haciendo')
    })

    it('con las flechas del teclado se pasa de una a otra', async () => {
      const { getByRole } = renderBoard({ columns: three, items: withDoing })

      await fireEvent.keyDown(getByRole('tab', { selected: true }), { key: 'ArrowLeft' })
      expect(getByRole('tab', { selected: true }).textContent).toContain('1 · Por hacer')

      await fireEvent.keyDown(getByRole('tab', { selected: true }), { key: 'End' })
      expect(getByRole('tab', { selected: true }).textContent).toContain('3 · Hecho')
    })

    it('si la columna elegida desaparece, vuelve a la primera con algo', async () => {
      const utils = renderBoard({ columns: three, items: withDoing })
      await fireEvent.click(utils.getByRole('tab', { name: /Hecho/ }))

      await utils.rerender({ columns: three.slice(0, 2), items: withDoing })

      expect(utils.getByRole('tab', { selected: true }).textContent).toContain('2 · Haciendo')
    })

    it('con una sola columna no hay tira', () => {
      const { queryByRole } = renderBoard({ columns: [columns[0]] })

      expect(queryByRole('tablist')).toBeNull()
    })
  })

  it('difumina el borde por el que quedan columnas, y solo si desborda', async () => {
    const { container } = renderBoard()
    const board = container.querySelector<HTMLElement>('.board')!
    expect(board.className).not.toMatch(/board--more-/)

    // Simula un tablero de 300 px con 900 de columnas, desplazado 100.
    Object.defineProperty(board, 'clientWidth', { value: 300, configurable: true })
    Object.defineProperty(board, 'scrollWidth', { value: 900, configurable: true })
    board.scrollLeft = 100
    await fireEvent.scroll(board)
    expect(board.classList).toContain('board--more-start')
    expect(board.classList).toContain('board--more-end')

    board.scrollLeft = 600
    await fireEvent.scroll(board)
    expect(board.classList).not.toContain('board--more-end')
  })
})
