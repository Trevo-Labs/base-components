import { render, screen } from '@testing-library/vue'
import { describe, it, expect } from 'vitest'
import { Columns3 } from 'lucide-vue-next'
import BaseFilterButton from './base-filter-button.vue'

describe('BaseFilterButton', () => {
  it('sin filtros puestos no enseña contador ni se marca', () => {
    const { container } = render(BaseFilterButton, { props: { label: 'Filtros' } })

    expect(screen.queryByText('0')).toBeNull()
    expect(container.querySelector('.base-filter-button--active')).toBeNull()
  })

  /**
   * El contador es lo que separa «no hay nada» de «no hay nada CON ESTE
   * FILTRO», que es la confusión más cara de cualquier listado.
   */
  it('con filtros puestos los cuenta y se marca', () => {
    const { container } = render(BaseFilterButton, {
      props: { label: 'Filtros', activeCount: 3 },
    })

    expect(screen.getByText('3')).toBeTruthy()
    expect(container.querySelector('.base-filter-button--active')).not.toBeNull()
  })

  it('por defecto es un botón de verdad', () => {
    render(BaseFilterButton, { props: { label: 'Filtros' } })
    expect(screen.getByRole('button', { name: /Filtros/ }).getAttribute('type')).toBe('button')
  })

  /** Un `button` dentro de otro no es HTML válido: el navegador lo deshace. */
  it('puede ser un span, para ir dentro de otro botón', () => {
    const { container } = render(BaseFilterButton, {
      props: { label: 'Columnas', as: 'span' },
    })

    expect(container.querySelector('span.base-filter-button')).not.toBeNull()
    expect(container.querySelector('button')).toBeNull()
  })

  it('admite otro icono sin romperse', () => {
    const { container } = render(BaseFilterButton, {
      props: { label: 'Columnas', icon: Columns3 },
    })

    expect(container.querySelector('svg')).not.toBeNull()
  })
})
