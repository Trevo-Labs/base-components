import { render } from '@testing-library/vue'
import { describe, it, expect } from 'vitest'
import BaseFormSection from './base-form-section.vue'

describe('BaseFormSection', () => {
  it('es una región con su título y los campos dentro', () => {
    const { getByRole, getByText } = render(BaseFormSection, {
      props: { title: 'Datos', description: 'Lo básico para identificarlo' },
      slots: { default: '<input aria-label="Nombre" />' },
    })
    const region = getByRole('region', { name: 'Datos' })
    expect(region.querySelector('input')).toBeTruthy()
    expect(getByText('Lo básico para identificarlo')).toBeTruthy()
  })

  it('con número, lo pinta delante sin que entre en el nombre', () => {
    const { getByRole, container } = render(BaseFormSection, {
      props: { title: 'Dirección', number: 2 },
    })
    expect(container.querySelector('.number')?.textContent?.trim()).toBe('2')
    expect(container.querySelector('.number')?.getAttribute('aria-hidden')).toBe('true')
    expect(getByRole('heading').textContent).toContain('Dirección')
  })

  it('a un lado por defecto, o apilada', async () => {
    const { container, rerender } = render(BaseFormSection, { props: { title: 'x' } })
    expect(container.querySelector('.base-form-section--side')).toBeTruthy()
    await rerender({ title: 'x', layout: 'stacked' })
    expect(container.querySelector('.base-form-section--stacked')).toBeTruthy()
  })
})
