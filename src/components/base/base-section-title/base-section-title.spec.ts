import { render } from '@testing-library/vue'
import { describe, it, expect } from 'vitest'
import { Users } from 'lucide-vue-next'
import BaseSectionTitle from './base-section-title.vue'

describe('BaseSectionTitle', () => {
  it('pinta el título como h3 por defecto y sin contador', () => {
    const { getByRole, container } = render(BaseSectionTitle, { props: { title: 'Por persona' } })
    const heading = getByRole('heading', { level: 3 })
    expect(heading.textContent).toContain('Por persona')
    expect(container.querySelector('.count')).toBeNull()
  })

  it('el nivel, el contador y la descripción son opcionales', () => {
    const { getByRole, container, getByText } = render(BaseSectionTitle, {
      props: { title: 'Contratos', count: 0, description: 'Los vigentes.', as: 'h2' },
    })
    expect(getByRole('heading', { level: 2 })).toBeTruthy()
    expect(container.querySelector('.count')?.textContent?.trim()).toBe('0')
    expect(getByText('Los vigentes.')).toBeTruthy()
  })

  it('el icono lleva su tono', () => {
    const { container } = render(BaseSectionTitle, {
      props: { title: 'Equipo', icon: Users, tone: 'teal' },
    })
    expect(container.querySelector('.icon--teal svg')).toBeTruthy()
  })

  it('las acciones van a la derecha', () => {
    const { getByRole } = render(BaseSectionTitle, {
      props: { title: 'x' },
      slots: { actions: '<button>CSV</button>' },
    })
    expect(getByRole('button', { name: 'CSV' }).closest('.actions')).toBeTruthy()
  })
})
