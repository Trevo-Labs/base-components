import { render } from '@testing-library/vue'
import { describe, it, expect, vi } from 'vitest'
import { h } from 'vue'
import BaseField from './base-field.vue'
import BaseInput from '../base-input/base-input.vue'
import BaseSelect from '../base-select/base-select.vue'

// La etiqueta puede ser un enlace a su sección; aquí no navega nadie, así que
// basta con que el enlace exista.
vi.mock('vue-router', () => ({
  RouterLink: { name: 'RouterLink', props: ['to'], template: '<a :href="to"><slot /></a>' },
}))

describe('BaseField', () => {
  it('asocia el label con un BaseInput del slot (for/id)', () => {
    const { getByLabelText } = render(BaseField, {
      props: { label: 'Nombre' },
      slots: { default: () => h(BaseInput, { modelValue: 'Ana' }) },
    })

    // getByLabelText solo encuentra el input si el <label for> apunta a su id.
    const input = getByLabelText('Nombre', { exact: false }) as HTMLInputElement
    expect(input.tagName).toBe('INPUT')
    expect(input.value).toBe('Ana')
  })

  // El select nativo va oculto: la etiqueta tiene que nombrar al trigger, que es
  // lo que se enfoca, y decir si es obligatorio.
  it('la etiqueta nombra al trigger de un BaseSelect del slot, con su valor', () => {
    const { getByRole } = render(BaseField, {
      props: { label: 'Estado' },
      slots: {
        default: () =>
          h(BaseSelect, { modelValue: 'activo' }, () => [
            h('option', { value: 'activo' }, 'Activo'),
          ]),
      },
    })

    const trigger = getByRole('combobox', { name: 'Estado' })
    expect(trigger.tagName).toBe('BUTTON')
    expect(trigger.textContent).toContain('Activo')
    expect(trigger.hasAttribute('aria-required')).toBe(false)
  })

  it('un campo obligatorio marca su BaseSelect con aria-required', () => {
    const { getByRole } = render(BaseField, {
      props: { label: 'Cliente', required: true },
      slots: {
        default: () =>
          h(BaseSelect, { modelValue: '' }, () => [h('option', { value: 'a' }, 'Ana')]),
      },
    })

    const trigger = getByRole('combobox', { name: /^Cliente/ })
    expect(trigger.getAttribute('aria-required')).toBe('true')
  })

  it('sin `to` la etiqueta no es un enlace', () => {
    const { container } = render(BaseField, {
      props: { label: 'Nombre' },
      slots: { default: '<input />' },
    })

    expect(container.querySelector('label a')).toBeNull()
  })

  it('con `to` la etiqueta enlaza a su sección, sin perder el for/id', () => {
    const { container, getByLabelText } = render(BaseField, {
      props: { label: 'Cliente', to: '/clientes' },
      slots: { default: () => h(BaseInput, { modelValue: 'Ana' }) },
    })

    expect(container.querySelector('label a')?.textContent?.trim()).toBe('Cliente')
    expect((getByLabelText('Cliente', { exact: false }) as HTMLInputElement).value).toBe('Ana')
  })

  it('muestra el error y oculta el hint cuando hay error', () => {
    const { getByText, queryByText } = render(BaseField, {
      props: { label: 'Email', error: 'Requerido', hint: 'pista' },
      slots: { default: '<input />' },
    })

    expect(getByText('Requerido')).toBeTruthy()
    expect(queryByText('pista')).toBeNull()
  })
})
