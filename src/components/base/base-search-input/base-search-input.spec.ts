import { render, fireEvent, screen } from '@testing-library/vue'
import { describe, it, expect } from 'vitest'
import BaseSearchInput from './base-search-input.vue'

describe('BaseSearchInput', () => {
  it('escribe en el modelo según se teclea', async () => {
    const { emitted } = render(BaseSearchInput, { props: { modelValue: '' } })

    await fireEvent.update(screen.getByRole('searchbox'), 'ruiz')

    expect(emitted()['update:modelValue']?.at(-1)).toEqual(['ruiz'])
  })

  /** Quien va al servidor no quiere una petición por tecla. */
  it('avisa aparte al pulsar enter, para quien busca en el servidor', async () => {
    const { emitted } = render(BaseSearchInput, { props: { modelValue: 'ruiz' } })

    await fireEvent.keyUp(screen.getByRole('searchbox'), { key: 'Enter' })

    expect(emitted().search?.at(-1)).toEqual(['ruiz'])
  })

  it('la x del campo de búsqueda también cuenta como buscar', async () => {
    const { emitted } = render(BaseSearchInput, { props: { modelValue: '' } })

    await fireEvent(screen.getByRole('searchbox'), new Event('search'))

    expect(emitted().search).toBeTruthy()
  })

  it('el placeholder hace de etiqueta: el campo no lleva ninguna a la vista', () => {
    render(BaseSearchInput, { props: { placeholder: 'Buscar contactos...' } })

    expect(screen.getByLabelText('Buscar contactos...')).toBeTruthy()
  })

  it('sin placeholder se llama «Buscar»', () => {
    render(BaseSearchInput)

    expect(screen.getByRole('searchbox', { name: 'Buscar' })).toBeTruthy()
  })
})
