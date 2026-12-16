import { fireEvent, render } from '@testing-library/vue'
import { h } from 'vue'
import BaseSelect from './base-select.vue'
import BaseField from '../base-field/base-field.vue'
import { describe, it, expect } from 'vitest'

const slot = '<option value="one">One</option><option value="two">Two</option>'

describe('BaseSelect', () => {
  it('muestra la opción seleccionada en el trigger', () => {
    const { getByRole } = render(BaseSelect, {
      props: { modelValue: 'one' },
      slots: { default: slot },
    })

    const trigger = getByRole('combobox')
    expect(trigger.textContent).toContain('One')
  })

  it('abre el panel y emite el valor al elegir una opción', async () => {
    const { getByRole, getAllByRole, emitted } = render(BaseSelect, {
      props: { modelValue: 'one' },
      slots: { default: slot },
    })

    // El panel no está montado hasta abrir
    expect(() => getByRole('listbox')).toThrow()

    await fireEvent.click(getByRole('combobox'))

    const options = getAllByRole('option')
    expect(options).toHaveLength(2)

    await fireEvent.click(options[1]) // "Two"
    expect(emitted()['update:modelValue']?.[0]).toEqual(['two'])
  })

  it('mantiene un select nativo oculto sincronizado para formularios', () => {
    const { container } = render(BaseSelect, {
      props: { modelValue: 'two' },
      slots: { default: slot },
    })

    const native = container.querySelector('select') as HTMLSelectElement
    expect(native).not.toBeNull()
    expect(native.value).toBe('two')
  })

  // INF-942: con `required` en el nativo, oculto y sin foco, un obligatorio
  // vacío dejaba el formulario inválido y el navegador cancelaba el envío sin
  // enseñar nada («An invalid form control is not focusable»).
  it('obligatorio y vacío no bloquea en silencio el envío del formulario', () => {
    const { container, getByRole } = render({
      components: { BaseSelect },
      template: `
        <form>
          <BaseSelect model-value="" required name="estado">
            <option value="">Elige</option>${slot}
          </BaseSelect>
        </form>`,
    })

    const native = container.querySelector('select') as HTMLSelectElement
    expect(native.required).toBe(false)
    expect(container.querySelector('form')?.checkValidity()).toBe(true)
    expect(getByRole('combobox').getAttribute('aria-required')).toBe('true')
  })

  // INF-941: el label apuntaba al select nativo, oculto; el lector oía solo el
  // valor («One, botón»). Ahora nombra al trigger, que es un combobox.
  describe('nombre accesible', () => {
    it('dentro de un BaseField, el label nombra al combobox y no al nativo', () => {
      const { getByLabelText, getByRole, container } = render(BaseField, {
        props: { label: 'Estado' },
        slots: {
          default: () =>
            h(BaseSelect, { modelValue: 'one' }, () => [h('option', { value: 'one' }, 'One')]),
        },
      })

      const control = getByLabelText('Estado')
      expect(control.getAttribute('role')).toBe('combobox')
      expect(getByRole('combobox', { name: 'Estado' })).toBe(control)
      expect(container.querySelector('select')?.hasAttribute('id')).toBe(false)
    })

    it('un id propio con su label for nombra al combobox', () => {
      const { getByRole } = render({
        components: { BaseSelect },
        template: `
          <label for="orden">Ordenar por</label>
          <BaseSelect id="orden" model-value="one">${slot}</BaseSelect>`,
      })

      expect(getByRole('combobox', { name: 'Ordenar por' })).toBeTruthy()
    })

    it('el aria-label va al combobox y el name al nativo', () => {
      const { getByRole, container } = render(BaseSelect, {
        props: { modelValue: 'one' },
        attrs: { 'aria-label': 'Persona', name: 'persona' },
        slots: { default: slot },
      })

      expect(getByRole('combobox', { name: 'Persona' })).toBeTruthy()
      const native = container.querySelector('select') as HTMLSelectElement
      expect(native.getAttribute('name')).toBe('persona')
      expect(native.hasAttribute('aria-label')).toBe(false)
    })

    it('sin etiqueta ni aria-label se nombra con su valor', () => {
      const { getByRole } = render(BaseSelect, {
        props: { modelValue: 'one' },
        slots: { default: slot },
      })

      expect(getByRole('combobox', { name: 'One' })).toBeTruthy()
    })

    it('obligatorio lo anuncia en el combobox y, abierto, apunta a su lista', async () => {
      const { getByRole } = render(BaseSelect, {
        props: { modelValue: '', required: true },
        slots: { default: slot },
      })

      const trigger = getByRole('combobox')
      expect(trigger.getAttribute('aria-required')).toBe('true')
      expect(trigger.hasAttribute('aria-controls')).toBe(false)

      await fireEvent.click(trigger)
      expect(trigger.getAttribute('aria-controls')).toBe(getByRole('listbox').id)
    })
  })
})
