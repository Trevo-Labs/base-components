import { render } from '@testing-library/vue'
import { describe, it, expect, vi } from 'vitest'
import { h } from 'vue'
import LabelLink from './label-link.vue'

vi.mock('vue-router', () => ({
  RouterLink: {
    name: 'RouterLink',
    props: ['to'],
    template: '<a :href="to"><slot /></a>',
  },
}))

function mountWith(to: string | null | undefined) {
  return render(LabelLink, { props: { to }, slots: { default: () => 'Categoría' } })
}

describe('LabelLink', () => {
  it('sin `to` pinta la etiqueta tal cual, sin enlace', () => {
    const { container, getByText } = mountWith(undefined)
    expect(getByText('Categoría')).toBeTruthy()
    expect(container.querySelector('a')).toBeNull()
  })

  it('con `null` tampoco hay enlace', () => {
    const { container } = mountWith(null)
    expect(container.querySelector('a')).toBeNull()
  })

  it('con `to` la etiqueta es un enlace a la sección', () => {
    const { getByRole } = mountWith('/categorias')
    const link = getByRole('link', { name: 'Categoría' })
    expect(link.getAttribute('href')).toBe('/categorias')
    expect(link.className).toContain('label-link')
  })

  it('el clic no se propaga al label que lo envuelve', () => {
    const onLabelClick = vi.fn()
    const { getByRole } = render({
      render: () =>
        h('label', { onClick: onLabelClick }, [h(LabelLink, { to: '/clientes' }, () => 'Cliente')]),
    })
    getByRole('link').click()
    expect(onLabelClick).not.toHaveBeenCalled()
  })
})
