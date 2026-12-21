import { fireEvent, render } from '@testing-library/vue'
import { afterEach, describe, it, expect, vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import BasePageHeader from './base-page-header.vue'

function makeRouter() {
  return createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/:pathMatch(.*)*', component: { template: '<div />' } }],
  })
}

function renderHeader(
  props: { title: string; [key: string]: unknown },
  slots: Record<string, string> = {}
) {
  const router = makeRouter()
  return { router, ...render(BasePageHeader, { props, slots, global: { plugins: [router] } }) }
}

describe('BasePageHeader', () => {
  afterEach(() => vi.restoreAllMocks())

  it('el título es el h1 de la pantalla', () => {
    const { getByRole } = renderHeader({ title: 'Clientes' })
    expect(getByRole('heading', { level: 1, name: 'Clientes' })).toBeTruthy()
  })

  it('pinta la descripción bajo el título', () => {
    const { getByText } = renderHeader({ title: 'Clientes', description: 'Todos los clientes' })
    expect(getByText('Todos los clientes')).toBeTruthy()
  })

  it('sin back ni breadcrumbs no hay migas', () => {
    const { queryByRole } = renderHeader({ title: 'Clientes' })
    expect(queryByRole('navigation')).toBeNull()
  })

  it('con back pinta la flecha de volver, el padre y el tramo actual', () => {
    const { getByRole, getByText } = renderHeader({
      title: 'Marta Ruiz',
      back: { to: '/clientes', label: 'Clientes' },
    })
    const nav = getByRole('navigation', { name: 'Ruta de navegación' })
    expect(nav).toBeTruthy()
    const backLink = getByRole('link', { name: 'Volver a Clientes' })
    expect(backLink.getAttribute('href')).toBe('/clientes')
    expect(getByRole('link', { name: 'Clientes' }).getAttribute('href')).toBe('/clientes')
    expect(getByText('Marta Ruiz', { selector: '[aria-current="page"]' })).toBeTruthy()
  })

  it('breadcrumbs manda sobre back y el padre es la última miga', () => {
    const { getByRole, queryByRole } = renderHeader({
      title: 'Revisión',
      back: { to: '/otra', label: 'Otra' },
      breadcrumbs: [
        { to: '/clientes', label: 'Clientes' },
        { to: '/clientes/1', label: 'Marta Ruiz' },
      ],
    })
    expect(queryByRole('link', { name: 'Otra' })).toBeNull()
    expect(getByRole('link', { name: 'Clientes' })).toBeTruthy()
    expect(getByRole('link', { name: 'Volver a Marta Ruiz' }).getAttribute('href')).toBe(
      '/clientes/1'
    )
  })

  it('si el padre es la pantalla anterior, vuelve con el atrás del navegador', async () => {
    const { router, getByRole } = renderHeader({
      title: 'Marta Ruiz',
      back: { to: '/clientes', label: 'Clientes' },
    })
    vi.spyOn(window.history, 'state', 'get').mockReturnValue({ back: '/clientes' })
    const backSpy = vi.spyOn(router, 'back').mockImplementation(() => {})
    const pushSpy = vi.spyOn(router, 'push')

    await fireEvent.click(getByRole('link', { name: 'Volver a Clientes' }))

    expect(backSpy).toHaveBeenCalledOnce()
    expect(pushSpy).not.toHaveBeenCalled()
  })

  it('si no, navega con el enlace', async () => {
    const { router, getByRole } = renderHeader({
      title: 'Marta Ruiz',
      back: { to: '/clientes', label: 'Clientes' },
    })
    const backSpy = vi.spyOn(router, 'back')
    const pushSpy = vi.spyOn(router, 'push')

    await fireEvent.click(getByRole('link', { name: 'Volver a Clientes' }))

    expect(backSpy).not.toHaveBeenCalled()
    expect(pushSpy).toHaveBeenCalled()
  })

  it('renderiza los slots badges, actions, menu y toolbar', () => {
    const { getByText } = renderHeader(
      { title: 'Clientes' },
      {
        badges: '<span>Activo</span>',
        actions: '<button>Nuevo</button>',
        menu: '<button>Más</button>',
        toolbar: '<span>Filtros</span>',
      }
    )
    for (const text of ['Activo', 'Nuevo', 'Más', 'Filtros']) expect(getByText(text)).toBeTruthy()
  })

  it('no renderiza el contenedor de acciones si no se usa el slot', () => {
    const { container } = renderHeader({ title: 'Clientes' })
    expect(container.querySelector('.header-actions')).toBeNull()
  })

  it('se monta también sin router instalado si no hay migas', () => {
    const { getByRole } = render(BasePageHeader, { props: { title: 'Clientes' } })
    expect(getByRole('heading', { level: 1 })).toBeTruthy()
  })
})
