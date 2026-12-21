import { fireEvent, render, screen } from '@testing-library/vue'
import { describe, expect, it, vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import BaseDropdown from './base-dropdown.vue'
import BaseDropdownItem from './base-dropdown-item.vue'

const remove = vi.fn()

async function openMenu(template: string) {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/:pathMatch(.*)*', component: { template: '<div />' } }],
  })
  render(
    {
      components: { BaseDropdown, BaseDropdownItem },
      setup: () => ({ remove }),
      template: `<BaseDropdown>${template}</BaseDropdown>`,
    },
    { global: { plugins: [router] } }
  )
  await fireEvent.click(screen.getByRole('button', { name: 'Acciones' }))
}

describe('BaseDropdownItem', () => {
  it('cierra el menú y hace lo suyo', async () => {
    await openMenu('<BaseDropdownItem danger @click="remove">Borrar</BaseDropdownItem>')
    const item = screen.getByRole('button', { name: 'Borrar' })
    expect(item.classList.contains('dropdown-item')).toBe(true)
    expect(item.classList.contains('dropdown-item--danger')).toBe(true)

    await fireEvent.click(item)

    expect(remove).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('menu')).toBeNull()
  })

  it('deshabilitada, lo está el botón', async () => {
    await openMenu('<BaseDropdownItem disabled @click="remove">Borrar</BaseDropdownItem>')
    expect(screen.getByRole('button', { name: 'Borrar' })).toHaveProperty('disabled', true)
  })

  it('con `to` o `href` es un enlace', async () => {
    await openMenu(
      '<BaseDropdownItem to="/items/1">Ver</BaseDropdownItem>' +
        '<BaseDropdownItem href="https://x.com" target="_blank" active>Fuera</BaseDropdownItem>'
    )
    expect(screen.getByRole('link', { name: 'Ver' }).getAttribute('href')).toBe('/items/1')
    const external = screen.getByRole('link', { name: 'Fuera' })
    expect(external.getAttribute('target')).toBe('_blank')
    expect(external.classList.contains('dropdown-item--active')).toBe(true)
  })

  it('fuera de un menú también vale: no hay nada que cerrar', async () => {
    remove.mockClear()
    render(BaseDropdownItem, { attrs: { onClick: remove }, slots: { default: 'Suelta' } })
    await fireEvent.click(screen.getByRole('button', { name: 'Suelta' }))
    expect(remove).toHaveBeenCalled()
  })
})
