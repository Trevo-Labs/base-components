import { render, fireEvent } from '@testing-library/vue'
import { describe, it, expect } from 'vitest'
import BaseFileDrop from './base-file-drop.vue'

const makeFile = () => new File(['a;b'], 'contactos.csv', { type: 'text/csv' })

describe('BaseFileDrop', () => {
  it('vacío: la zona es la etiqueta del input, con su ayuda', () => {
    const { getByLabelText, getByText } = render(BaseFileDrop, {
      props: { modelValue: null, hint: 'Hasta 5 MB', accept: '.csv' },
    })
    const input = getByLabelText(/Elige un fichero/) as HTMLInputElement
    expect(input.type).toBe('file')
    expect(input.accept).toBe('.csv')
    expect(getByText('Hasta 5 MB')).toBeTruthy()
  })

  it('al elegir emite el fichero', async () => {
    const { container, emitted } = render(BaseFileDrop, { props: { modelValue: null } })
    const input = container.querySelector('input[type="file"]') as HTMLInputElement
    const f = makeFile()
    Object.defineProperty(input, 'files', { value: [f] })
    await fireEvent.change(input)
    expect(emitted()['update:modelValue'][0]).toEqual([f])
  })

  it('con fichero enseña el nombre y deja quitarlo', async () => {
    const { getByText, getByRole, emitted } = render(BaseFileDrop, {
      props: { modelValue: makeFile() },
    })
    expect(getByText('contactos.csv')).toBeTruthy()
    await fireEvent.click(getByRole('button', { name: 'Quitar el fichero' }))
    expect(emitted()['update:modelValue'][0]).toEqual([null])
  })

  it('soltar un fichero encima lo elige', async () => {
    const { container, emitted } = render(BaseFileDrop, { props: { modelValue: null } })
    const f = makeFile()
    await fireEvent.drop(container.querySelector('.base-file-drop')!, {
      dataTransfer: { files: [f] },
    })
    expect(emitted()['update:modelValue'][0]).toEqual([f])
  })

  it('deshabilitado, soltar encima no elige nada', async () => {
    const { container, emitted } = render(BaseFileDrop, {
      props: { modelValue: null, disabled: true },
    })
    await fireEvent.drop(container.querySelector('.base-file-drop')!, {
      dataTransfer: { files: [makeFile()] },
    })
    expect(emitted()['update:modelValue']).toBeUndefined()
  })
})
