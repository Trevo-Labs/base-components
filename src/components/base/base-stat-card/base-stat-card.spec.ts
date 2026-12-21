import { render, fireEvent } from '@testing-library/vue'
import { describe, it, expect, vi } from 'vitest'
import BaseStatCard from './base-stat-card.vue'

vi.mock('vue-router', () => ({
  RouterLink: { name: 'RouterLink', props: ['to'], template: '<a :href="to"><slot /></a>' },
}))

describe('BaseStatCard', () => {
  it('pinta etiqueta, número y detalle', () => {
    const { getByText } = render(BaseStatCard, {
      props: { label: 'Pedidos abiertos', value: 3, detail: '1 sin asignar' },
    })
    expect(getByText('Pedidos abiertos')).toBeTruthy()
    expect(getByText('3')).toBeTruthy()
    expect(getByText('1 sin asignar')).toBeTruthy()
  })

  it('sin enlace ni click no es ni enlace ni botón', () => {
    const { queryByRole, container } = render(BaseStatCard, { props: { label: 'x', value: 1 } })
    expect(queryByRole('link')).toBeNull()
    expect(queryByRole('button')).toBeNull()
    expect(container.querySelector('.base-stat-card--link')).toBeNull()
  })

  it('con `to` es un enlace', () => {
    const { getByRole, container } = render(BaseStatCard, {
      props: { label: 'Pedidos', value: 1, to: '/pedidos' },
    })
    expect(getByRole('link').getAttribute('href')).toBe('/pedidos')
    expect(container.querySelector('.base-stat-card--link')).toBeTruthy()
  })

  it('con @click es un botón y emite', async () => {
    const { getByRole, emitted } = render(BaseStatCard, {
      props: { label: 'x', value: 1, onClick: () => {} },
    })
    await fireEvent.click(getByRole('button'))
    expect(emitted().click).toHaveLength(1)
  })

  it('el tono va en la clase y la alerta tiñe el número', () => {
    const { container } = render(BaseStatCard, {
      props: { label: 'x', value: 2, tone: 'danger', alert: 'danger', detail: 'd' },
    })
    expect(container.querySelector('.base-stat-card--danger')).toBeTruthy()
    expect(container.querySelector('.value--danger')).toBeTruthy()
    expect(container.querySelector('.detail--danger')).toBeTruthy()
  })

  it('la tendencia sustituye al detalle y lleva su tono', () => {
    const { container, getByText, queryByText } = render(BaseStatCard, {
      props: {
        label: 'x',
        value: '17 %',
        detail: 'no se ve',
        trend: { direction: 'down', text: '9 puntos menos', tone: 'worse' },
      },
    })
    expect(getByText('9 puntos menos')).toBeTruthy()
    expect(queryByText('no se ve')).toBeNull()
    expect(container.querySelector('.trend--worse')).toBeTruthy()
  })

  it('sin icono no pinta el cuadro del icono', () => {
    const { container } = render(BaseStatCard, { props: { label: 'x', value: 1 } })
    expect(container.querySelector('.icon')).toBeNull()
  })
})
