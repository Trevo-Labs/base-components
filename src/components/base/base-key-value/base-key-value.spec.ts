import { render } from '@testing-library/vue'
import { describe, it, expect, vi } from 'vitest'
import BaseKeyValue from './base-key-value.vue'

vi.mock('vue-router', () => ({
  RouterLink: { name: 'RouterLink', props: ['to'], template: '<a :href="to"><slot /></a>' },
}))

describe('BaseKeyValue', () => {
  it('pinta cada par con su etiqueta y un guion si no hay valor', () => {
    const { getByText, container } = render(BaseKeyValue, {
      props: {
        items: [
          { key: 'name', label: 'Nombre', value: 'Ferretería Sol' },
          { key: 'vat', label: 'CIF', value: null },
        ],
      },
    })
    expect(getByText('Nombre')).toBeTruthy()
    expect(getByText('Ferretería Sol')).toBeTruthy()
    expect(container.querySelector('.empty')?.textContent).toBe('—')
  })

  it('el texto de vacío se puede cambiar', () => {
    const { getByText } = render(BaseKeyValue, {
      props: { items: [{ key: 'x', label: 'Teléfono', empty: 'Sin teléfono' }] },
    })
    expect(getByText('Sin teléfono')).toBeTruthy()
  })

  it('un valor con `to` es un enlace, y con `href` abre fuera', () => {
    const { getAllByRole, container } = render(BaseKeyValue, {
      props: {
        items: [
          { key: 'customer', label: 'Cliente', value: 'Sol', to: '/clientes/1' },
          { key: 'web', label: 'Web', value: 'sol.es', href: 'https://sol.es' },
          { key: 'none', label: 'Sin valor', value: '', to: '/x' },
        ],
      },
    })
    const links = getAllByRole('link')
    expect(links).toHaveLength(2)
    expect(links[0].getAttribute('href')).toBe('/clientes/1')
    expect(links[1].getAttribute('target')).toBe('_blank')
    // Sin valor no hay enlace a ninguna parte.
    expect(container.querySelectorAll('.empty')).toHaveLength(1)
  })

  it('copyable pinta el botón de copiar', () => {
    const { getByText, getByRole } = render(BaseKeyValue, {
      props: { items: [{ key: 'ref', label: 'Referencia', value: 'A-123', copyable: true }] },
    })
    expect(getByText('A-123')).toBeTruthy()
    expect(getByRole('button')).toBeTruthy()
  })

  it('la etiqueta enlaza a su sección con labelTo', () => {
    const { getByRole } = render(BaseKeyValue, {
      props: { items: [{ key: 'c', label: 'Categoría', value: 'Ropa', labelTo: '/categorias' }] },
    })
    expect(getByRole('link', { name: 'Categoría' }).getAttribute('href')).toBe('/categorias')
  })

  it('el slot por clave sustituye al valor', () => {
    const { getByText, queryByText } = render(BaseKeyValue, {
      props: { items: [{ key: 'status', label: 'Estado', value: 'activo' }] },
      slots: { 'value-status': '<span>Activo</span>' },
    })
    expect(getByText('Activo')).toBeTruthy()
    expect(queryByText('activo')).toBeNull()
  })

  it('columnas, ancho completo y pista', () => {
    const { container, getByText } = render(BaseKeyValue, {
      props: {
        cols: 3,
        items: [{ key: 'd', label: 'Dirección', value: 'Calle', wide: true, hint: 'Fiscal' }],
      },
    })
    expect(container.querySelector('.base-key-value--3')).toBeTruthy()
    expect(container.querySelector('.item--wide')).toBeTruthy()
    expect(getByText('Fiscal')).toBeTruthy()
  })
})
