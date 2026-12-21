import { fireEvent, render } from '@testing-library/vue'
import { describe, it, expect } from 'vitest'
import BaseInput from './base-input.vue'

describe('BaseInput', () => {
  it('renderiza un input de texto con el valor del modelo', () => {
    const { getByRole } = render(BaseInput, { props: { modelValue: 'Ana' } })

    const input = getByRole('textbox') as HTMLInputElement
    expect(input.tagName).toBe('INPUT')
    expect(input.value).toBe('Ana')
  })

  it('emite update:modelValue con el texto al escribir', async () => {
    const { getByRole, emitted } = render(BaseInput, { props: { modelValue: '' } })

    await fireEvent.update(getByRole('textbox'), 'Mantenimiento')

    expect(emitted()['update:modelValue']?.[0]).toEqual(['Mantenimiento'])
  })

  it('emite cadena vacía al borrar el contenido de un input de texto', async () => {
    const { getByRole, emitted } = render(BaseInput, { props: { modelValue: 'algo' } })

    await fireEvent.update(getByRole('textbox'), '')

    expect(emitted()['update:modelValue']?.[0]).toEqual([''])
  })

  describe('type="number"', () => {
    it('emite un number, no el string del input', async () => {
      const { getByRole, emitted } = render(BaseInput, {
        props: { modelValue: 0, type: 'number' },
      })

      await fireEvent.update(getByRole('spinbutton'), '42')

      expect(emitted()['update:modelValue']?.[0]).toEqual([42])
      expect(typeof (emitted()['update:modelValue']?.[0] as unknown[])[0]).toBe('number')
    })

    it('emite undefined cuando se vacía el campo (no 0 ni NaN)', async () => {
      const { getByRole, emitted } = render(BaseInput, {
        props: { modelValue: 42, type: 'number' },
      })

      await fireEvent.update(getByRole('spinbutton'), '')

      expect(emitted()['update:modelValue']?.[0]).toEqual([undefined])
    })

    it('emite decimales sin perder precisión', async () => {
      const { getByRole, emitted } = render(BaseInput, {
        props: { modelValue: 0, type: 'number' },
      })

      await fireEvent.update(getByRole('spinbutton'), '19.99')

      expect(emitted()['update:modelValue']?.[0]).toEqual([19.99])
    })

    it('emite números negativos', async () => {
      const { getByRole, emitted } = render(BaseInput, {
        props: { modelValue: 0, type: 'number' },
      })

      await fireEvent.update(getByRole('spinbutton'), '-5')

      expect(emitted()['update:modelValue']?.[0]).toEqual([-5])
    })
  })

  describe('error', () => {
    it('añade la clase de error cuando la prop está activa', () => {
      const { getByRole } = render(BaseInput, { props: { modelValue: '', error: true } })

      expect(getByRole('textbox').classList.contains('base-input--error')).toBe(true)
    })

    it('no añade la clase de error por defecto', () => {
      const { getByRole } = render(BaseInput, { props: { modelValue: '' } })

      expect(getByRole('textbox').classList.contains('base-input--error')).toBe(false)
    })

    it('marca también el textarea en error', () => {
      const { getByRole } = render(BaseInput, {
        props: { modelValue: '', type: 'textarea', error: true },
      })

      expect(getByRole('textbox').classList.contains('base-input--error')).toBe(true)
    })
  })

  describe('type="textarea"', () => {
    it('renderiza un textarea con las filas indicadas', () => {
      const { getByRole } = render(BaseInput, {
        props: { modelValue: 'notas', type: 'textarea', rows: 5 },
      })

      const area = getByRole('textbox') as HTMLTextAreaElement
      expect(area.tagName).toBe('TEXTAREA')
      expect(area.rows).toBe(5)
      expect(area.value).toBe('notas')
    })

    it('emite el texto al escribir en el textarea', async () => {
      const { getByRole, emitted } = render(BaseInput, {
        props: { modelValue: '', type: 'textarea' },
      })

      await fireEvent.update(getByRole('textbox'), 'Condiciones de pago')

      expect(emitted()['update:modelValue']?.[0]).toEqual(['Condiciones de pago'])
    })
  })

  describe('afijos', () => {
    it('muestra el sufijo junto al input', () => {
      const { getByText } = render(BaseInput, {
        props: { modelValue: 100, type: 'number', suffix: '€' },
      })

      expect(getByText('€')).toBeTruthy()
    })

    it('muestra el prefijo delante del input', () => {
      const { container, getByText } = render(BaseInput, {
        props: { modelValue: '600 000 000', prefix: '+34' },
      })

      const affixes = container.querySelectorAll('.base-input-affix > *')
      expect(getByText('+34')).toBeTruthy()
      expect(affixes[0]?.textContent).toBe('+34')
      expect(affixes[1]?.tagName).toBe('INPUT')
    })

    it('con afijo sigue emitiendo number en los inputs numéricos', async () => {
      const { getByRole, emitted } = render(BaseInput, {
        props: { modelValue: 0, type: 'number', suffix: '€' },
      })

      await fireEvent.update(getByRole('spinbutton'), '250')

      expect(emitted()['update:modelValue']?.[0]).toEqual([250])
    })

    it('sin afijos deja el input suelto, sin contenedor ni spans', () => {
      const { container } = render(BaseInput, { props: { modelValue: '' } })

      expect(container.querySelector('.base-input-affix')).toBeNull()
      expect(container.querySelector('.affix')).toBeNull()
      expect(container.querySelector('input.base-input')).toBeTruthy()
    })

    it('marca el error en la caja para que el scroll al primer error la encuentre', () => {
      const { container } = render(BaseInput, {
        props: { modelValue: '', suffix: '€', error: true },
      })

      expect(container.querySelector('.base-input-affix--error')).toBeTruthy()
    })
  })

  describe('type="password"', () => {
    const input = (container: Element) => container.querySelector('input') as HTMLInputElement
    const eye = (container: Element) =>
      container.querySelector('.base-input-affix .action') as HTMLButtonElement | null

    it('muestra el botón de ver/ocultar por defecto', () => {
      const { container } = render(BaseInput, { props: { modelValue: '', type: 'password' } })

      expect(eye(container)).toBeTruthy()
      expect(eye(container)?.type).toBe('button')
    })

    it('alterna el type del input entre password y text', async () => {
      const { container } = render(BaseInput, {
        props: { modelValue: 'secreto', type: 'password' },
      })

      expect(input(container).type).toBe('password')

      await fireEvent.click(eye(container)!)
      expect(input(container).type).toBe('text')

      await fireEvent.click(eye(container)!)
      expect(input(container).type).toBe('password')
    })

    it('nombra el botón y refleja el estado en aria-pressed', async () => {
      const { container } = render(BaseInput, { props: { modelValue: '', type: 'password' } })

      expect(eye(container)?.getAttribute('aria-label')).toBe('Mostrar contraseña')
      expect(eye(container)?.getAttribute('aria-pressed')).toBe('false')

      await fireEvent.click(eye(container)!)

      expect(eye(container)?.getAttribute('aria-label')).toBe('Ocultar contraseña')
      expect(eye(container)?.getAttribute('aria-pressed')).toBe('true')
    })

    it('acepta otros textos para el botón', () => {
      const { container } = render(BaseInput, {
        props: { modelValue: '', type: 'password', showPasswordLabel: 'Show password' },
      })

      expect(eye(container)?.getAttribute('aria-label')).toBe('Show password')
    })

    it('no toca los campos que no son de contraseña', () => {
      const { container } = render(BaseInput, { props: { modelValue: '', type: 'email' } })

      expect(eye(container)).toBeNull()
    })
  })

  describe('estados y atributos', () => {
    it('propaga disabled, readonly y required al control', () => {
      const { getByRole } = render(BaseInput, {
        props: { modelValue: 'x', disabled: true, readonly: true, required: true },
      })

      const input = getByRole('textbox') as HTMLInputElement
      expect(input.disabled).toBe(true)
      expect(input.readOnly).toBe(true)
      expect(input.required).toBe(true)
    })

    it('marca la clase de solo lectura', () => {
      const { getByRole } = render(BaseInput, { props: { modelValue: 'x', readonly: true } })

      expect(getByRole('textbox').classList.contains('base-input--readonly')).toBe(true)
    })

    it('muestra el placeholder', () => {
      const { getByPlaceholderText } = render(BaseInput, {
        props: { modelValue: '', placeholder: 'Buscar…' },
      })

      expect(getByPlaceholderText('Buscar…')).toBeTruthy()
    })

    it('genera un id propio cuando no está dentro de un BaseField', () => {
      const { getByRole } = render(BaseInput, { props: { modelValue: '' } })

      expect(getByRole('textbox').id).toBeTruthy()
    })
  })

  describe('delegación en BaseDatePicker', () => {
    it('con type="date" renderiza el date picker en vez de un input nativo', () => {
      const { getByRole, queryByRole } = render(BaseInput, {
        props: { modelValue: '2026-07-02', type: 'date' },
      })

      expect(queryByRole('textbox')).toBeNull()
      expect(getByRole('button').textContent).toContain('2/7/2026')
    })

    it('con type="datetime-local" el picker incluye la hora', () => {
      const { getByRole } = render(BaseInput, {
        props: { modelValue: '2026-07-02T09:30', type: 'datetime-local' },
      })

      expect(getByRole('button').textContent).toContain('09:30')
    })

    it('convierte un modelValue nulo en cadena vacía para el picker', () => {
      const { getByRole } = render(BaseInput, {
        props: { modelValue: undefined, type: 'date', placeholder: 'dd/mm/aaaa' },
      })

      expect(getByRole('button').textContent).toContain('dd/mm/aaaa')
    })

    it('reemite hacia arriba la fecha elegida en el picker', async () => {
      const { getByRole, getAllByRole, emitted } = render(BaseInput, {
        props: { modelValue: '2026-07-02', type: 'date' },
      })

      await fireEvent.click(getByRole('button'))
      const day15 = getAllByRole('button').find((b) => b.textContent?.trim() === '15')
      await fireEvent.click(day15!)

      expect(emitted()['update:modelValue']?.[0]).toEqual(['2026-07-15'])
    })
  })
})
