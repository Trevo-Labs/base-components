import { render, fireEvent } from '@testing-library/vue'
import { describe, it, expect } from 'vitest'
import BaseSteps from './base-steps.vue'

const steps = [
  { key: 'what', label: 'Qué' },
  { key: 'where', label: 'Dónde', detail: 'Calle Mayor 12' },
  { key: 'who', label: 'Quién' },
]

describe('BaseSteps', () => {
  it('marca el actual y da por hechos los anteriores', () => {
    const { getAllByRole, getByText } = render(BaseSteps, {
      props: { steps, current: 'where', label: 'Pasos del alta' },
    })
    const items = getAllByRole('listitem')
    expect(items.map((i) => i.className)).toEqual([
      'item item--done',
      'item item--current',
      'item item--todo',
    ])
    expect(items[1].getAttribute('aria-current')).toBe('step')
    expect(getByText('Calle Mayor 12')).toBeTruthy()
    expect(getAllByRole('list', { name: 'Pasos del alta' })).toHaveLength(1)
  })

  it('los hechos se anuncian como hechos', () => {
    const { getAllByText } = render(BaseSteps, { props: { steps, current: 'who' } })
    expect(getAllByText('hecho')).toHaveLength(2)
  })

  it('con done explícito manda la lista', () => {
    const { container } = render(BaseSteps, {
      props: { steps, current: 'what', done: ['who'] },
    })
    expect(container.querySelectorAll('.item--done')).toHaveLength(1)
  })

  it('navegable: los hechos son botones que emiten select', async () => {
    const { getAllByRole, emitted } = render(BaseSteps, {
      props: { steps, current: 'who', navigable: true },
    })
    const buttons = getAllByRole('button')
    expect(buttons).toHaveLength(2)
    await fireEvent.click(buttons[0])
    expect(emitted().select[0]).toEqual(['what'])
  })

  it('sin navigable no hay nada que pulsar', () => {
    const { queryAllByRole } = render(BaseSteps, { props: { steps, current: 'who' } })
    expect(queryAllByRole('button')).toHaveLength(0)
  })

  it("navigable 'all': todos son botones, también el actual y los que faltan", async () => {
    const { getAllByRole, emitted } = render(BaseSteps, {
      props: { steps, current: 'what', navigable: 'all' },
    })
    const buttons = getAllByRole('button')
    expect(buttons).toHaveLength(3)
    await fireEvent.click(buttons[2])
    expect(emitted().select[0]).toEqual(['who'])
  })

  it('en horizontal, el nombre lleva su title (por si se corta)', () => {
    const { getByText } = render(BaseSteps, { props: { steps, current: 'what' } })
    expect(getByText('Dónde').getAttribute('title')).toBe('Dónde')
  })
})
