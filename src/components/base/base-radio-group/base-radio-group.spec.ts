import { render, fireEvent } from '@testing-library/vue'
import { describe, it, expect } from 'vitest'
import BaseRadioGroup from './base-radio-group.vue'

const options = [
  { value: 'upsert', label: 'Crear y actualizar', hint: 'Lo que ya existe se actualiza' },
  { value: 'create', label: 'Solo crear' },
]

describe('BaseRadioGroup', () => {
  it('es un grupo con su leyenda y marca la elegida', () => {
    const { getByRole } = render(BaseRadioGroup, {
      props: { modelValue: 'create', options, label: 'Qué hacer' },
    })
    expect(getByRole('group', { name: 'Qué hacer' })).toBeTruthy()
    expect((getByRole('radio', { name: /Solo crear/ }) as HTMLInputElement).checked).toBe(true)
  })

  it('emite el valor al elegir', async () => {
    const { getByRole, emitted } = render(BaseRadioGroup, {
      props: { modelValue: 'create', options },
    })
    await fireEvent.click(getByRole('radio', { name: /Crear y actualizar/ }))
    expect(emitted()['update:modelValue'][0]).toEqual(['upsert'])
  })

  it('los radios comparten nombre', () => {
    const { getAllByRole } = render(BaseRadioGroup, { props: { modelValue: null, options } })
    const [first, second] = getAllByRole('radio') as HTMLInputElement[]
    expect(first.name).toBeTruthy()
    expect(first.name).toBe(second.name)
  })

  it('deshabilitado, no se elige ninguna', () => {
    const { getAllByRole } = render(BaseRadioGroup, {
      props: { modelValue: null, options, disabled: true },
    })
    // Los deshabilita el `<fieldset disabled>`: la propiedad del input no cambia.
    for (const radio of getAllByRole('radio')) expect(radio.matches(':disabled')).toBe(true)
  })
})
