import { render, fireEvent } from '@testing-library/vue'
import { describe, it, expect } from 'vitest'
import BaseDisclosure from './base-disclosure.vue'

describe('BaseDisclosure', () => {
  it('empieza plegado, con aria-expanded y aria-controls', () => {
    const { getByRole, getByText } = render(BaseDisclosure, {
      props: { label: 'Ver la explicación' },
      slots: { default: 'Texto largo' },
    })
    const button = getByRole('button', { name: 'Ver la explicación' })
    expect(button.getAttribute('aria-expanded')).toBe('false')
    const body = getByText('Texto largo').closest('.base-collapse') as HTMLElement
    expect(button.getAttribute('aria-controls')).toBe(body.id)
    expect(body.style.display).toBe('none')
  })

  it('al pulsar se abre y lo cuenta', async () => {
    const { getByRole, getByText, emitted } = render(BaseDisclosure, {
      props: { label: 'Más opciones' },
      slots: { default: 'Campos' },
    })
    await fireEvent.click(getByRole('button'))
    expect(getByRole('button').getAttribute('aria-expanded')).toBe('true')
    expect((getByText('Campos').closest('.base-collapse') as HTMLElement).style.display).toBe('')
    expect(emitted()['update:open']?.[0]).toEqual([true])
  })

  it('puede empezar abierto y llevar el resumen en un slot', () => {
    const { getByRole } = render(BaseDisclosure, {
      props: { open: true, variant: 'title' },
      slots: { summary: 'Hechos <span>3</span>', default: 'x' },
    })
    expect(getByRole('button').textContent).toContain('Hechos')
    expect(getByRole('button').getAttribute('aria-expanded')).toBe('true')
  })

  it('sigue a la prop open cuando la cambian desde fuera', async () => {
    const { getByRole, rerender } = render(BaseDisclosure, {
      props: { label: 'Detalle', open: false },
      slots: { default: 'x' },
    })
    await rerender({ open: true })
    expect(getByRole('button').getAttribute('aria-expanded')).toBe('true')
  })
})
