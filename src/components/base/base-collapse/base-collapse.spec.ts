import { render } from '@testing-library/vue'
import { describe, it, expect } from 'vitest'
import BaseCollapse from './base-collapse.vue'

describe('BaseCollapse', () => {
  it('cerrado, el contenido está en el DOM pero oculto', () => {
    const { getByText } = render(BaseCollapse, {
      props: { open: false, id: 'detail' },
      slots: { default: 'Lo de dentro' },
    })
    const body = getByText('Lo de dentro')
    expect(body.id).toBe('detail')
    expect(body.style.display).toBe('none')
  })

  it('abierto, se ve', async () => {
    const { getByText, rerender } = render(BaseCollapse, {
      props: { open: false },
      slots: { default: 'Lo de dentro' },
    })
    await rerender({ open: true })
    expect(getByText('Lo de dentro').style.display).toBe('')
  })

  it('admite otra etiqueta para el envoltorio', () => {
    const { container } = render(BaseCollapse, {
      props: { open: true, as: 'ul' },
      slots: { default: '<li>uno</li>' },
    })
    expect(container.querySelector('ul.base-collapse')).toBeTruthy()
  })

  it('la clase que se le pone va al envoltorio', () => {
    const { container } = render(BaseCollapse, {
      props: { open: true },
      attrs: { class: 'my-detail' },
      slots: { default: 'x' },
    })
    expect(container.querySelector('.base-collapse.my-detail')).toBeTruthy()
  })

  it('con lazy, cerrado no está en el DOM', async () => {
    const { queryByText, rerender } = render(BaseCollapse, {
      props: { open: false, lazy: true },
      slots: { default: 'Pesado' },
    })
    expect(queryByText('Pesado')).toBeNull()
    await rerender({ open: true, lazy: true })
    expect(queryByText('Pesado')).toBeTruthy()
  })
})
