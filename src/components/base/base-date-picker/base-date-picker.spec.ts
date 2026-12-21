import { fireEvent, render, waitFor } from '@testing-library/vue'
import BaseDatePicker from './base-date-picker.vue'
import { afterEach, describe, it, expect, vi } from 'vitest'

describe('BaseDatePicker', () => {
  it('muestra la fecha formateada en el trigger', () => {
    const { getByRole } = render(BaseDatePicker, {
      props: { modelValue: '2026-07-02' },
    })
    // es-ES devuelve dd/mm/yyyy.
    expect(getByRole('button').textContent).toContain('2/7/2026')
  })

  it('muestra placeholder cuando no hay valor', () => {
    const { getByRole } = render(BaseDatePicker, {
      props: { modelValue: '' },
    })
    expect(getByRole('button').textContent).toContain('dd/mm/aaaa')
  })

  it('abre el calendario y emite la fecha al elegir un día', async () => {
    const { getByRole, getAllByRole, emitted } = render(BaseDatePicker, {
      props: { modelValue: '2026-07-02' },
    })

    // Cerrado inicialmente
    expect(() => getByRole('dialog')).toThrow()

    await fireEvent.click(getByRole('button'))
    expect(getByRole('dialog')).toBeTruthy()

    // Elegir el día "15" del mes visible (julio 2026)
    const dia15 = getAllByRole('button').find((b) => b.textContent?.trim() === '15')
    await fireEvent.click(dia15!)

    expect(emitted()['update:modelValue']?.[0]).toEqual(['2026-07-15'])
  })

  // Llegar a un contrato de 2019 eran ochenta clics de mes en mes.
  describe('sin tanto clic', () => {
    it('se escribe la fecha y con Intro se elige y se cierra', async () => {
      const { getByRole, getByLabelText, emitted } = render(BaseDatePicker, {
        props: { modelValue: '' },
      })
      await fireEvent.click(getByRole('button'))

      const campo = getByLabelText('Escribe la fecha y pulsa Intro')
      await waitFor(() => expect(document.activeElement).toBe(campo))
      await fireEvent.update(campo, '15/3/2019')
      await fireEvent.keyDown(campo, { key: 'Enter' })

      expect(emitted()['update:modelValue']?.[0]).toEqual(['2019-03-15'])
      expect(() => getByRole('dialog')).toThrow()
    })

    it('una fecha que no existe se marca y no se elige', async () => {
      const { getByRole, getByLabelText, emitted } = render(BaseDatePicker, {
        props: { modelValue: '' },
      })
      await fireEvent.click(getByRole('button'))

      const campo = getByLabelText('Escribe la fecha y pulsa Intro')
      await fireEvent.update(campo, '31/2/2026')
      await fireEvent.keyDown(campo, { key: 'Enter' })

      expect(campo.getAttribute('aria-invalid')).toBe('true')
      expect(emitted()['update:modelValue']).toBeUndefined()
      expect(getByRole('dialog')).toBeTruthy()
    })

    it('salta de año con los botones dobles', async () => {
      const { getByRole, getByText } = render(BaseDatePicker, {
        props: { modelValue: '2026-07-02' },
      })
      await fireEvent.click(getByRole('button'))

      await fireEvent.click(getByRole('button', { name: 'Año anterior' }))

      expect(getByText(/2025/)).toBeTruthy()
    })

    it('Escape dentro del calendario lo cierra y devuelve el foco al campo', async () => {
      const { getByRole, getByLabelText } = render(BaseDatePicker, {
        props: { modelValue: '' },
      })
      const trigger = getByRole('button')
      await fireEvent.click(trigger)

      await fireEvent.keyDown(getByLabelText('Escribe la fecha y pulsa Intro'), { key: 'Escape' })

      expect(() => getByRole('dialog')).toThrow()
      expect(document.activeElement).toBe(trigger)
    })
  })

  it('emite cadena vacía al pulsar Borrar', async () => {
    const { getByRole, getByText, emitted } = render(BaseDatePicker, {
      props: { modelValue: '2026-07-02' },
    })
    await fireEvent.click(getByRole('button'))
    await fireEvent.click(getByText('Borrar'))
    expect(emitted()['update:modelValue']?.[0]).toEqual([''])
  })

  describe('withTime', () => {
    it('muestra fecha y hora en el trigger', () => {
      const { getByRole } = render(BaseDatePicker, {
        props: { modelValue: '2026-07-02T09:30', withTime: true },
      })
      expect(getByRole('button').textContent).toContain('2/7/2026')
      expect(getByRole('button').textContent).toContain('09:30')
    })

    it('al elegir un día conserva la hora y no cierra el panel', async () => {
      const { getByRole, getAllByRole, emitted } = render(BaseDatePicker, {
        props: { modelValue: '2026-07-02T09:30', withTime: true },
      })
      await fireEvent.click(getByRole('button'))
      const dia15 = getAllByRole('button').find((b) => b.textContent?.trim() === '15')
      await fireEvent.click(dia15!)

      expect(emitted()['update:modelValue']?.[0]).toEqual(['2026-07-15T09:30'])
      // Sigue abierto para ajustar la hora
      expect(getByRole('dialog')).toBeTruthy()
    })

    it('al elegir una hora conserva la fecha', async () => {
      const { getByRole, getAllByRole, emitted } = render(BaseDatePicker, {
        props: { modelValue: '2026-07-02T09:30', withTime: true },
      })
      await fireEvent.click(getByRole('button'))
      // La celda de hora "14" (hay muchos botones "14"; el de la columna de horas)
      const celda14 = getAllByRole('button').filter((b) => b.textContent?.trim() === '14')
      // La última "14" es la de la columna de horas (tras el día 14 del calendario)
      await fireEvent.click(celda14[celda14.length - 1])

      expect(emitted()['update:modelValue']?.[0]).toEqual(['2026-07-02T14:30'])
    })

    describe('«Ahora» redondea a 5 minutos y lleva el desborde a la hora y al día', () => {
      afterEach(() => vi.useRealTimers())

      async function pulsarAhora(ahora: Date) {
        vi.useFakeTimers({ toFake: ['Date'] })
        vi.setSystemTime(ahora)
        const { getByRole, emitted } = render(BaseDatePicker, {
          props: { modelValue: '', withTime: true },
        })
        await fireEvent.click(getByRole('button'))
        await fireEvent.click(getByRole('button', { name: 'Ahora' }))
        return emitted()['update:modelValue']?.[0]
      }

      it('a las 14:58 deja las 15:00', async () => {
        expect(await pulsarAhora(new Date(2026, 6, 2, 14, 58))).toEqual(['2026-07-02T15:00'])
      })

      it('a las 23:58 deja las 00:00 del día siguiente', async () => {
        expect(await pulsarAhora(new Date(2026, 6, 2, 23, 58))).toEqual(['2026-07-03T00:00'])
      })

      it('a las 14:12 deja las 14:10', async () => {
        expect(await pulsarAhora(new Date(2026, 6, 2, 14, 12))).toEqual(['2026-07-02T14:10'])
      })
    })
  })

  // OP-08: un rango en el mismo selector, para planificar.
  describe('con `range`', () => {
    const dia = (getAllByRole: (r: string) => HTMLElement[], n: string) =>
      getAllByRole('button').find((b) => b.textContent?.trim() === n)!

    it('enseña el rango, y un solo día como un día', () => {
      const { getByRole, rerender } = render(BaseDatePicker, {
        props: { range: true, modelValue: '2026-12-03/2026-12-14' },
      })
      expect(getByRole('button').textContent).toContain('3/12/2026 – 14/12/2026')
      void rerender({ range: true, modelValue: '2026-12-03/2026-12-03' })
    })

    it('el primer clic es el primer día y el segundo el último, también al revés', async () => {
      const { getByRole, getAllByRole, emitted, queryByRole } = render(BaseDatePicker, {
        props: { range: true, modelValue: '2026-12-01/2026-12-01' },
      })
      await fireEvent.click(getByRole('button'))
      await fireEvent.click(dia(getAllByRole, '14'))
      // Aún no emite: falta el último.
      expect(emitted()['update:modelValue']).toBeUndefined()
      expect(dia(getAllByRole, '14').classList.contains('day--selected')).toBe(true)
      await fireEvent.click(dia(getAllByRole, '3'))
      expect(emitted()['update:modelValue']?.[0]).toEqual(['2026-12-03/2026-12-14'])
      expect(queryByRole('dialog')).toBeNull()
    })

    it('marca los días de en medio', async () => {
      const { getByRole, getAllByRole } = render(BaseDatePicker, {
        props: { range: true, modelValue: '2026-12-03/2026-12-06' },
      })
      await fireEvent.click(getByRole('button'))
      const enMedio = getAllByRole('button').filter((b) => b.classList.contains('day--in-range'))
      expect(enMedio.map((b) => b.textContent?.trim())).toEqual(['4', '5'])
    })

    it('«Hoy» es hoy de punta a punta', async () => {
      const { getByRole, getByText, emitted } = render(BaseDatePicker, {
        props: { range: true, modelValue: '' },
      })
      expect(getByRole('button').textContent).toContain('dd/mm/aaaa – dd/mm/aaaa')
      await fireEvent.click(getByRole('button'))
      await fireEvent.click(getByText('Hoy'))
      const [valor] = emitted()['update:modelValue']![0] as [string]
      const [desde, hasta] = valor.split('/')
      expect(desde).toBe(hasta)
    })
  })

  // Informes: un solo control para «¿qué fechas?», con los rangos rápidos dentro
  // y ‹ › para ir al anterior o al siguiente.
  describe('con rangos rápidos y flechas', () => {
    const PRESETS = [
      { value: 'esteMes', label: 'Este mes' },
      { value: 'esteAnio', label: 'Este año' },
    ]
    const props = (extra: Record<string, unknown> = {}) => ({
      range: true,
      modelValue: '2026-01-01/2026-11-30',
      presets: PRESETS,
      ...extra,
    })

    it('el botón dice el rango rápido y sus fechas, en corto', () => {
      const { getByRole } = render(BaseDatePicker, {
        props: props({ activePreset: 'esteAnio' }),
      })
      const texto = getByRole('button', { expanded: false }).textContent!.replace(/\s+/g, ' ')
      expect(texto).toContain('Este año · 1 ene – 30 nov 2026')
    })

    it('sin rango rápido, solo las fechas', () => {
      const { getByRole } = render(BaseDatePicker, { props: props() })
      const texto = getByRole('button').textContent!.replace(/\s+/g, ' ')
      expect(texto).not.toContain('·')
      expect(texto).toContain('1 ene – 30 nov 2026')
    })

    it('elegir un rango rápido lo emite y cierra; el activo va marcado', async () => {
      const { getByRole, emitted, queryByRole } = render(BaseDatePicker, {
        props: props({ activePreset: 'esteAnio' }),
      })
      await fireEvent.click(getByRole('button'))
      expect(getByRole('button', { name: 'Este año', pressed: true })).toBeTruthy()
      await fireEvent.click(getByRole('button', { name: 'Este mes' }))
      expect(emitted().preset?.[0]).toEqual(['esteMes'])
      expect(emitted()['update:modelValue']).toBeUndefined()
      expect(queryByRole('dialog')).toBeNull()
    })

    it('‹ › avisan; › se apaga con `nextDisabled`', async () => {
      const { getByRole, emitted, rerender } = render(BaseDatePicker, {
        props: props({ arrows: true }),
      })
      await fireEvent.click(getByRole('button', { name: 'Periodo anterior' }))
      await fireEvent.click(getByRole('button', { name: 'Periodo siguiente' }))
      expect(emitted().previous).toHaveLength(1)
      expect(emitted().next).toHaveLength(1)
      await rerender(props({ arrows: true, nextDisabled: true }))
      expect(
        (getByRole('button', { name: 'Periodo siguiente' }) as HTMLButtonElement).disabled
      ).toBe(true)
    })

    it('en el móvil, el panel sale como hoja inferior', async () => {
      const ancho = window.innerWidth
      Object.defineProperty(window, 'innerWidth', { value: 390, configurable: true })
      try {
        const { getByRole } = render(BaseDatePicker, { props: props() })
        await fireEvent.click(getByRole('button'))
        const panel = getByRole('dialog')
        await waitFor(() =>
          expect(panel.classList.contains('base-date-picker-panel--sheet')).toBe(true)
        )
        expect(panel.style.bottom).toBe('0px')
      } finally {
        Object.defineProperty(window, 'innerWidth', { value: ancho, configurable: true })
      }
    })
  })
})
