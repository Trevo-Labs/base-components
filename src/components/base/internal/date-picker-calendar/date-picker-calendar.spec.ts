import { fireEvent, render } from '@testing-library/vue'
import { describe, it, expect } from 'vitest'
import DatePickerCalendar, { type DateCell } from './date-picker-calendar.vue'

const WEEKDAYS = ['L', 'M', 'X', 'J', 'V', 'S', 'D']

// Rejilla mínima: el último día de junio (fuera de mes) y los seis primeros de
// julio de 2026, con el día 2 marcado como "hoy".
const CELLS: DateCell[] = [
  { iso: '2026-06-30', day: 30, inMonth: false, isToday: false },
  { iso: '2026-07-01', day: 1, inMonth: true, isToday: false },
  { iso: '2026-07-02', day: 2, inMonth: true, isToday: true },
  { iso: '2026-07-03', day: 3, inMonth: true, isToday: false },
  { iso: '2026-07-04', day: 4, inMonth: true, isToday: false },
  { iso: '2026-07-05', day: 5, inMonth: true, isToday: false },
  { iso: '2026-07-06', day: 6, inMonth: true, isToday: false },
]

const mount = (props: Partial<Record<string, unknown>> = {}) =>
  render(DatePickerCalendar, {
    props: {
      monthLabel: 'julio 2026',
      weekdays: WEEKDAYS,
      cells: CELLS,
      selectedDate: '2026-07-02',
      ...props,
    },
  })

// El botón del día N dentro de la rejilla (excluye la navegación de mes).
const day = (getAllByRole: ReturnType<typeof mount>['getAllByRole'], n: number) =>
  getAllByRole('button').find((b) => b.textContent?.trim() === String(n))!

describe('DatePickerCalendar', () => {
  it('muestra la etiqueta del mes visible', () => {
    const { getByText } = mount()

    expect(getByText('julio 2026')).toBeTruthy()
  })

  it('pinta la cabecera de días de la semana', () => {
    const { getByText } = mount()

    for (const d of WEEKDAYS) {
      expect(getByText(d)).toBeTruthy()
    }
  })

  it('pinta una celda por cada día recibido', () => {
    const { getAllByRole } = mount()

    // 7 días + los 4 botones de navegación (año y mes, a cada lado).
    expect(getAllByRole('button')).toHaveLength(CELLS.length + 4)
  })

  it('salta de año en año además de mes en mes', async () => {
    const { getByRole, emitted } = mount()

    await fireEvent.click(getByRole('button', { name: 'Año anterior' }))
    await fireEvent.click(getByRole('button', { name: 'Año siguiente' }))

    expect(emitted()['prev-year']).toHaveLength(1)
    expect(emitted()['next-year']).toHaveLength(1)
  })

  describe('selección de día', () => {
    it('emite choose-day con el ISO del día pulsado', async () => {
      const { getAllByRole, emitted } = mount()

      await fireEvent.click(day(getAllByRole, 4))

      expect(emitted()['choose-day']?.[0]).toEqual(['2026-07-04'])
    })

    it('emite también al pulsar un día de fuera del mes visible', async () => {
      const { getAllByRole, emitted } = mount()

      await fireEvent.click(day(getAllByRole, 30))

      expect(emitted()['choose-day']?.[0]).toEqual(['2026-06-30'])
    })

    it('emite aunque el día ya esté seleccionado', async () => {
      const { getAllByRole, emitted } = mount()

      await fireEvent.click(day(getAllByRole, 2))

      expect(emitted()['choose-day']?.[0]).toEqual(['2026-07-02'])
    })
  })

  describe('navegación de mes', () => {
    it('emite prev-month al pulsar la flecha izquierda', async () => {
      const { getByTitle, emitted } = mount()

      await fireEvent.click(getByTitle('Mes anterior'))

      expect(emitted()['prev-month']).toHaveLength(1)
      expect(emitted()['next-month']).toBeUndefined()
    })

    it('emite next-month al pulsar la flecha derecha', async () => {
      const { getByTitle, emitted } = mount()

      await fireEvent.click(getByTitle('Mes siguiente'))

      expect(emitted()['next-month']).toHaveLength(1)
    })
  })

  describe('estados visuales de las celdas', () => {
    it('marca como seleccionado el día que coincide con selectedDate', () => {
      const { getAllByRole } = mount()

      expect(day(getAllByRole, 2).classList.contains('day--selected')).toBe(true)
      expect(day(getAllByRole, 3).classList.contains('day--selected')).toBe(false)
    })

    it('atenúa los días que no pertenecen al mes visible', () => {
      const { getAllByRole } = mount()

      expect(day(getAllByRole, 30).classList.contains('day--muted')).toBe(true)
      expect(day(getAllByRole, 1).classList.contains('day--muted')).toBe(false)
    })

    it('resalta el día de hoy', () => {
      const { getAllByRole } = mount()

      expect(day(getAllByRole, 2).classList.contains('day--today')).toBe(true)
      expect(day(getAllByRole, 1).classList.contains('day--today')).toBe(false)
    })

    it('con un rango marca sus puntas y los días de en medio', () => {
      const { getAllByRole } = mount({
        selectedDate: '',
        rangeFrom: '2026-07-01',
        rangeTo: '2026-07-04',
      })

      expect(day(getAllByRole, 1).classList.contains('day--selected')).toBe(true)
      expect(day(getAllByRole, 4).classList.contains('day--selected')).toBe(true)
      expect(day(getAllByRole, 2).classList.contains('day--in-range')).toBe(true)
      expect(day(getAllByRole, 5).classList.contains('day--in-range')).toBe(false)
    })

    it('sin selección no marca ninguna celda como seleccionada', () => {
      const { container } = mount({ selectedDate: '' })

      expect(container.querySelectorAll('.day--selected')).toHaveLength(0)
    })

    it('los botones son type="button" para no enviar el formulario que los contiene', () => {
      const { getAllByRole } = mount()

      for (const b of getAllByRole('button')) {
        expect((b as HTMLButtonElement).type).toBe('button')
      }
    })
  })
})
