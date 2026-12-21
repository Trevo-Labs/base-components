import { render, fireEvent } from '@testing-library/vue'
import { describe, it, expect } from 'vitest'
import BaseSegmented from './base-segmented.vue'

const options = [
  { value: 'abiertas', label: 'Abiertas', count: 3 },
  { value: 'resueltas', label: 'Resueltas' },
  { value: 'todas', label: 'Todas', hidden: true },
]

describe('BaseSegmented', () => {
  it('pinta las opciones visibles y marca la activa', () => {
    const { getByText, queryByText } = render(BaseSegmented, {
      props: { options, modelValue: 'abiertas', label: 'Vista' },
    })
    const active = getByText('Abiertas', { exact: false }).closest('button')!
    expect(active.getAttribute('aria-checked')).toBe('true')
    expect(active.classList.contains('option--active')).toBe(true)
    expect(getByText('Resueltas').closest('button')!.getAttribute('aria-checked')).toBe('false')
    expect(queryByText('Todas')).toBeNull()
  })

  it('emite el valor al pulsar', async () => {
    const { getByText, emitted } = render(BaseSegmented, {
      props: { options, modelValue: 'abiertas' },
    })
    await fireEvent.click(getByText('Resueltas'))
    expect(emitted()['update:modelValue'][0]).toEqual(['resueltas'])
  })

  it('pinta el contador cuando se da', () => {
    const { container } = render(BaseSegmented, { props: { options, modelValue: 'abiertas' } })
    expect(container.querySelector('.count')?.textContent?.trim()).toBe('3')
  })

  it('es un grupo de radios con nombre', () => {
    const { container } = render(BaseSegmented, {
      props: { options, modelValue: 'abiertas', label: 'Vista' },
    })
    const group = container.querySelector('[role="radiogroup"]')!
    expect(group.getAttribute('aria-label')).toBe('Vista')
    expect(group.querySelectorAll('[role="radio"]')).toHaveLength(2)
  })

  it('la tira se desliza de lado sin partirse', () => {
    const { container } = render(BaseSegmented, { props: { options, modelValue: 'abiertas' } })
    expect(container.querySelector('.base-segmented')?.classList.contains('scroll-strip')).toBe(
      true
    )
  })
})
