import { fireEvent, render } from '@testing-library/vue'
import { describe, it, expect } from 'vitest'
import BaseColorPicker from './base-color-picker.vue'

describe('BaseColorPicker', () => {
  it('pinta las ocho muestras de la paleta más la opción automática', () => {
    const { getAllByRole } = render(BaseColorPicker, { props: { modelValue: null } })

    expect(getAllByRole('radio')).toHaveLength(9)
  })

  it('acepta otra paleta y sin «Automático» si no se quiere', () => {
    const { getAllByRole, queryByText } = render(BaseColorPicker, {
      props: {
        modelValue: null,
        palette: [{ hex: '#000000', name: 'Negro' }],
        allowEmpty: false,
      },
    })

    expect(getAllByRole('radio')).toHaveLength(1)
    expect(queryByText('Automático')).toBeNull()
  })

  it('emite el hexadecimal de la muestra elegida', async () => {
    const { getByLabelText, emitted } = render(BaseColorPicker, { props: { modelValue: null } })

    await fireEvent.click(getByLabelText('Violeta'))

    expect(emitted()['update:modelValue']?.[0]).toEqual(['#6d28d9'])
  })

  it('emite null al volver a automático', async () => {
    const { getByText, emitted } = render(BaseColorPicker, { props: { modelValue: '#6d28d9' } })

    await fireEvent.click(getByText('Automático'))

    expect(emitted()['update:modelValue']?.[0]).toEqual([null])
  })

  it('marca como seleccionada la muestra del valor actual', () => {
    const { getByLabelText } = render(BaseColorPicker, { props: { modelValue: '#15803d' } })

    expect(getByLabelText('Verde').getAttribute('aria-checked')).toBe('true')
    expect(getByLabelText('Rojo').getAttribute('aria-checked')).toBe('false')
  })

  it('sin valor deja marcado el automático', () => {
    const { getByText } = render(BaseColorPicker, { props: { modelValue: null } })

    expect(getByText('Automático').getAttribute('aria-checked')).toBe('true')
  })

  // Cualquier otro color, en el selector del inspector.
  describe('color libre', () => {
    it('sin elegir, es una muestra más que abre el panel', async () => {
      const { getByRole, emitted } = render(BaseColorPicker, { props: { modelValue: null } })
      const custom = getByRole('button', { name: 'Otro color' })
      expect(custom.getAttribute('aria-expanded')).toBe('false')

      await fireEvent.click(custom)

      expect(custom.getAttribute('aria-expanded')).toBe('true')
      const field = getByRole('dialog').querySelector('input')!
      await fireEvent.update(field, '#123456')
      await fireEvent.keyDown(field, { key: 'Enter' })
      expect(emitted()['update:modelValue']?.[0]).toEqual(['#123456'])
    })

    it('un color de fuera de la paleta se ve en esa muestra, con el anillo', () => {
      const { getByRole } = render(BaseColorPicker, { props: { modelValue: '#123456' } })

      const custom = getByRole('button', { name: 'Otro color: #123456' })
      expect(custom.classList.contains('swatch--active')).toBe(true)
      expect(getByRole('radio', { name: 'Automático' }).getAttribute('aria-checked')).toBe('false')
    })

    it('Escape lo cierra y devuelve el foco a la muestra', async () => {
      const { getByRole, queryByRole } = render(BaseColorPicker, { props: { modelValue: null } })
      const custom = getByRole('button', { name: 'Otro color' })
      await fireEvent.click(custom)

      await fireEvent.keyDown(getByRole('dialog'), { key: 'Escape' })

      expect(queryByRole('dialog')).toBeNull()
      expect(document.activeElement).toBe(custom)
    })
  })
})
