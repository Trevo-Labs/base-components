import { render, fireEvent } from '@testing-library/vue'
import { describe, it, expect } from 'vitest'
import ColorSpectrum from './color-spectrum.vue'

const mount = (modelValue: string | null = '#1e3a8a') =>
  render(ColorSpectrum, { props: { modelValue } })

describe('ColorSpectrum', () => {
  it('pinta el color de partida en el hexadecimal y en los dos tiradores', () => {
    const { getByLabelText } = mount('#b91c1c')
    expect(getByLabelText('Código hexadecimal')).toHaveProperty('value', '#b91c1c')
    expect(getByLabelText('Tono').getAttribute('aria-valuenow')).toBe('0')
    expect(getByLabelText('Saturación y brillo').getAttribute('aria-valuetext')).toBe('#b91c1c')
  })

  // Quien guarda con cada cambio: Intro y el blur del mismo campo no pueden
  // ser dos peticiones.
  it('escrito a mano se normaliza y se emite una sola vez', async () => {
    const { getByLabelText, emitted } = mount()
    const field = getByLabelText('Código hexadecimal')

    await fireEvent.update(field, '18A')
    await fireEvent.keyDown(field, { key: 'Enter' })
    await fireEvent.blur(field)

    expect(emitted()['update:modelValue']).toEqual([['#1188aa']])
    expect(field).toHaveProperty('value', '#1188aa')
  })

  it('lo que no es un color se marca y no se emite', async () => {
    const { getByLabelText, emitted } = mount()
    const field = getByLabelText('Código hexadecimal')

    await fireEvent.update(field, 'azul')
    await fireEvent.keyDown(field, { key: 'Enter' })

    expect(field.getAttribute('aria-invalid')).toBe('true')
    expect(emitted()['update:modelValue']).toBeUndefined()
  })

  // Mantener la flecha son muchas pulsaciones: se emite al soltarla.
  it('con las flechas se mueve, y emite al soltar', async () => {
    const { getByLabelText, emitted } = mount('#ff0000')
    const hue = getByLabelText('Tono')

    await fireEvent.keyDown(hue, { key: 'ArrowRight', shiftKey: true })
    await fireEvent.keyDown(hue, { key: 'ArrowRight', shiftKey: true })
    expect(hue.getAttribute('aria-valuenow')).toBe('20')
    expect(emitted()['update:modelValue']).toBeUndefined()

    await fireEvent.keyUp(hue, { key: 'ArrowRight' })
    expect(emitted()['update:modelValue']).toEqual([['#ff5500']])
  })

  it('el brillo baja con la flecha abajo', async () => {
    const { getByLabelText, emitted } = mount('#ffffff')
    const plane = getByLabelText('Saturación y brillo')

    await fireEvent.keyDown(plane, { key: 'ArrowDown', shiftKey: true })
    await fireEvent.keyUp(plane, { key: 'ArrowDown' })

    expect(emitted()['update:modelValue']).toEqual([['#e6e6e6']])
  })
})
