import { render } from '@testing-library/vue'
import { describe, it, expect } from 'vitest'
import { Package } from 'lucide-vue-next'
import BaseActionCard from './base-action-card.vue'

describe('BaseActionCard', () => {
  it('pinta título, línea, cuerpo y acciones', () => {
    const { getByRole, getByText } = render(BaseActionCard, {
      props: { title: 'Facturación', description: 'Emite y cobra facturas', icon: Package },
      slots: {
        default: 'Tres usuarios',
        actions: '<button>Quitar</button>',
      },
    })
    expect(getByRole('heading', { name: 'Facturación' })).toBeTruthy()
    expect(getByText('Emite y cobra facturas')).toBeTruthy()
    expect(getByText('Tres usuarios')).toBeTruthy()
    expect(getByRole('button', { name: 'Quitar' }).closest('.actions')).toBeTruthy()
  })

  it('con imagen pinta el logo y no el icono', () => {
    const { container } = render(BaseActionCard, {
      props: { title: 'Integración', image: '/logo.svg', icon: Package },
    })
    expect(container.querySelector('img.image')?.getAttribute('src')).toBe('/logo.svg')
    expect(container.querySelector('.icon')).toBeNull()
  })

  it('apagada con muted y sin pie si no hay acciones', () => {
    const { container } = render(BaseActionCard, { props: { title: 'Contabilidad', muted: true } })
    expect(container.querySelector('.base-action-card--muted')).toBeTruthy()
    expect(container.querySelector('.actions')).toBeNull()
  })
})
