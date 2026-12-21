import { render } from '@testing-library/vue'
import { describe, it, expect } from 'vitest'
import { createRouter, createMemoryHistory } from 'vue-router'
import BaseLinkList, { type LinkListItem } from './base-link-list.vue'

const router = createRouter({
  history: createMemoryHistory(),
  routes: [{ path: '/:p(.*)*', component: { template: '<div />' } }],
})

const items: LinkListItem[] = [
  {
    key: 'a',
    to: '/pedidos/1',
    lead: '10:30',
    title: 'Revisión anual',
    subtitle: 'Calle Mayor 12',
    badges: [{ label: 'Por confirmar', variant: 'warning' }],
  },
  { key: 'b', to: '/pedidos/2', title: 'Pedido 2', muted: true },
  { key: 'c', title: 'Sin enlace' },
]

describe('BaseLinkList', () => {
  it('cada fila con destino es un enlace con su dato, título y badges', () => {
    const { getAllByRole, getByText } = render(BaseLinkList, {
      props: { items },
      global: { plugins: [router] },
    })
    const links = getAllByRole('link')
    expect(links).toHaveLength(2)
    expect(links[0].getAttribute('href')).toBe('/pedidos/1')
    expect(links[0].textContent).toContain('10:30')
    expect(getByText('Por confirmar')).toBeTruthy()
    expect(getByText('Sin enlace').closest('a')).toBeNull()
  })

  it('max corta la lista', () => {
    const { getAllByRole } = render(BaseLinkList, {
      props: { items, max: 1 },
      global: { plugins: [router] },
    })
    expect(getAllByRole('listitem')).toHaveLength(1)
  })

  it('la acción va fuera del enlace y recibe la fila', () => {
    const { getByRole } = render(BaseLinkList, {
      props: { items: [items[0]] },
      slots: {
        action: '<template #action="{ item }"><button>Confirmar {{ item.key }}</button></template>',
      },
      global: { plugins: [router] },
    })
    const button = getByRole('button', { name: 'Confirmar a' })
    expect(button.closest('a')).toBeNull()
  })
})
