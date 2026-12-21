import { fireEvent, render } from '@testing-library/vue'
import { describe, it, expect, vi } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'
import DatePickerTimeColumns from './date-picker-time-columns.vue'

const montar = (props: { selectedHour: number | null; selectedMinute: number | null }) =>
  render(DatePickerTimeColumns, { props })

// Botones de cada columna: la primera son las horas, la segunda los minutos.
const columnas = (container: Element) => {
  const [horas, minutos] = [...container.querySelectorAll('.col')]
  return {
    horas: [...horas.querySelectorAll('button')],
    minutos: [...minutos.querySelectorAll('button')],
  }
}

describe('DatePickerTimeColumns', () => {
  describe('celdas disponibles', () => {
    it('lista las 24 horas del día', () => {
      const { container } = montar({ selectedHour: 9, selectedMinute: 30 })

      expect(columnas(container).horas).toHaveLength(24)
    })

    it('lista los minutos en tramos de 5 (12 celdas: 0…55)', () => {
      const { container } = montar({ selectedHour: 9, selectedMinute: 30 })

      const minutos = columnas(container).minutos.map((b) => b.textContent?.trim())
      expect(minutos).toHaveLength(12)
      expect(minutos[0]).toBe('00')
      expect(minutos[1]).toBe('05')
      expect(minutos.at(-1)).toBe('55')
    })

    it('rellena con cero a la izquierda horas y minutos de un dígito', () => {
      const { container } = montar({ selectedHour: 0, selectedMinute: 0 })
      const { horas } = columnas(container)

      expect(horas[0].textContent?.trim()).toBe('00')
      expect(horas[9].textContent?.trim()).toBe('09')
      expect(horas[23].textContent?.trim()).toBe('23')
    })
  })

  describe('selección', () => {
    it('emite choose-hour con la hora pulsada', async () => {
      const { container, emitted } = montar({ selectedHour: 9, selectedMinute: 30 })

      await fireEvent.click(columnas(container).horas[14])

      expect(emitted()['choose-hour']?.[0]).toEqual([14])
    })

    it('emite choose-minute con el minuto pulsado, no con su índice', async () => {
      const { container, emitted } = montar({ selectedHour: 9, selectedMinute: 30 })

      // Índice 3 → minuto 15.
      await fireEvent.click(columnas(container).minutos[3])

      expect(emitted()['choose-minute']?.[0]).toEqual([15])
    })

    it('elegir hora no emite minuto (y al revés)', async () => {
      const { container, emitted } = montar({ selectedHour: 9, selectedMinute: 30 })

      await fireEvent.click(columnas(container).horas[0])

      expect(emitted()['choose-hour']?.[0]).toEqual([0])
      expect(emitted()['choose-minute']).toBeUndefined()
    })

    it('emite la medianoche (hora 0) igual que cualquier otra', async () => {
      const { container, emitted } = montar({ selectedHour: 12, selectedMinute: 0 })

      await fireEvent.click(columnas(container).horas[0])

      expect(emitted()['choose-hour']?.[0]).toEqual([0])
    })
  })

  describe('estado seleccionado', () => {
    it('resalta la hora y el minuto en curso', () => {
      const { container } = montar({ selectedHour: 9, selectedMinute: 30 })
      const { horas, minutos } = columnas(container)

      expect(horas[9].classList.contains('cell--selected')).toBe(true)
      expect(minutos[6].classList.contains('cell--selected')).toBe(true) // 6*5 = 30
    })

    it('resalta una sola celda por columna', () => {
      const { container } = montar({ selectedHour: 9, selectedMinute: 30 })

      expect(container.querySelectorAll('.cell--selected')).toHaveLength(2)
    })

    it('sin selección (null) no resalta ninguna celda', () => {
      const { container } = montar({ selectedHour: null, selectedMinute: null })

      expect(container.querySelectorAll('.cell--selected')).toHaveLength(0)
    })

    it('un minuto que no cae en el tramo de 5 no resalta nada en su columna', () => {
      const { container } = montar({ selectedHour: 9, selectedMinute: 37 })

      expect(container.querySelectorAll('.cell--selected')).toHaveLength(1)
    })

    it('los botones son type="button" para no enviar el formulario que los contiene', () => {
      const { container } = montar({ selectedHour: 9, selectedMinute: 30 })
      const { horas, minutos } = columnas(container)

      for (const b of [...horas, ...minutos]) {
        expect(b.type).toBe('button')
      }
    })
  })

  describe('scrollSelectedIntoView (expuesto al padre)', () => {
    it('centra en su columna las celdas seleccionadas', async () => {
      const scrollIntoView = vi.fn()
      Element.prototype.scrollIntoView = scrollIntoView

      const hijo = ref<InstanceType<typeof DatePickerTimeColumns> | null>(null)
      const Padre = defineComponent({
        setup: () => () =>
          h(DatePickerTimeColumns, { ref: hijo, selectedHour: 9, selectedMinute: 30 }),
      })
      render(Padre)

      hijo.value!.scrollSelectedIntoView()
      await nextTick()

      expect(scrollIntoView).toHaveBeenCalledTimes(2) // hora + minuto
      expect(scrollIntoView).toHaveBeenCalledWith({ block: 'center' })
    })

    it('no falla cuando no hay nada seleccionado', async () => {
      const scrollIntoView = vi.fn()
      Element.prototype.scrollIntoView = scrollIntoView

      const hijo = ref<InstanceType<typeof DatePickerTimeColumns> | null>(null)
      const Padre = defineComponent({
        setup: () => () =>
          h(DatePickerTimeColumns, { ref: hijo, selectedHour: null, selectedMinute: null }),
      })
      render(Padre)

      hijo.value!.scrollSelectedIntoView()
      await nextTick()

      expect(scrollIntoView).not.toHaveBeenCalled()
    })
  })
})
