import { fireEvent, render, waitFor } from '@testing-library/vue'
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

  it('una opción apagada se ve con su porqué, pero no se elige ni con el teclado', async () => {
    const { getByRole, getAllByRole, emitted } = render(BaseSelect, {
      props: { modelValue: 'one', searchable: false },
      slots: {
        default:
          '<option value="one">One</option>' +
          '<option value="two" disabled data-reason="No la tienes">Two</option>' +
          '<option value="three">Three</option>',
      },
    })

    await fireEvent.click(getByRole('combobox'))
    const [, dos] = getAllByRole('option')
    expect(dos.getAttribute('aria-disabled')).toBe('true')
    expect(dos.textContent).toContain('No la tienes')

    await fireEvent.click(dos)
    expect(emitted()['update:modelValue']).toBeUndefined()

    // Con la flecha salta de «One» a «Three».
    await fireEvent.keyDown(getByRole('combobox'), { key: 'ArrowDown' })
    await fireEvent.keyDown(getByRole('combobox'), { key: 'Enter' })
    expect(emitted()['update:modelValue']?.[0]).toEqual(['three'])
  })

  describe('searchable', () => {
    /**
     * Encendido por defecto: con un catálogo largo, un select sin buscador
     * obliga a hacer scroll hasta dar con la opción, y ninguna pantalla sabe de
     * antemano cuántas tendrá. El foco va al buscador para poder teclear nada
     * más abrir.
     */
    it('sin decir nada, pinta el buscador y le da el foco', async () => {
      const { getByRole } = render(BaseSelect, {
        props: { modelValue: 'one' },
        slots: { default: slot },
      })
      await fireEvent.click(getByRole('combobox'))
      const input = document.querySelector('.search-input') as HTMLInputElement
      expect(input).not.toBeNull()
      await waitFor(() => expect(document.activeElement).toBe(input))
    })

    // Sin esto el foco caía en <body>: dentro de un modal, Escape y Tab dejaban de llegarle.
    it.each([
      ['Escape', 'Escape'],
      ['Intro', 'Enter'],
    ])('al cerrar con %s desde el buscador, el foco vuelve al disparador', async (_n, tecla) => {
      const { getByRole } = render(BaseSelect, {
        props: { modelValue: 'one' },
        slots: { default: slot },
      })
      await fireEvent.click(getByRole('combobox'))
      const input = document.querySelector('.search-input') as HTMLInputElement
      await waitFor(() => expect(document.activeElement).toBe(input))

      await fireEvent.keyDown(input, { key: tecla })

      expect(document.querySelector('.search-input')).toBeNull()
      expect(document.activeElement).toBe(getByRole('combobox'))
    })

    it('con :searchable="false" no hay buscador y sale la lista entera', async () => {
      const { getByRole, getAllByRole } = render(BaseSelect, {
        props: { modelValue: 'one', searchable: false },
        slots: { default: slot },
      })
      await fireEvent.click(getByRole('combobox'))
      expect(document.querySelector('.search-input')).toBeNull()
      expect(getAllByRole('option')).toHaveLength(2)
    })

    // Sin buscador no hay texto que crear: la fila de alta no puede salir
    // aunque el select se haya marcado `creatable`.
    it('con :searchable="false" tampoco ofrece crear', async () => {
      const { getByRole } = render(BaseSelect, {
        props: { modelValue: 'one', searchable: false, creatable: true },
        slots: { default: slot },
      })
      await fireEvent.click(getByRole('combobox'))
      expect(document.querySelector('.option--create')).toBeNull()
    })

    it('filtra las opciones por el texto tecleado', async () => {
      const { getByRole, getAllByRole } = render(BaseSelect, {
        props: { modelValue: 'one', searchable: true },
        slots: { default: slot },
      })
      await fireEvent.click(getByRole('combobox'))
      expect(getAllByRole('option')).toHaveLength(2)

      const input = document.querySelector('.search-input') as HTMLInputElement
      await fireEvent.update(input, 'two')

      const options = getAllByRole('option')
      expect(options).toHaveLength(1)
      expect(options[0].textContent).toContain('Two')
    })

    // Una opción se busca también por datos que no caben (una referencia, una calle)
    // en la etiqueta; y «colon» tiene que encontrar «Colón».
    it('encuentra por el texto de data-search y sin tildes', async () => {
      const { getByRole, getAllByRole } = render(BaseSelect, {
        props: { modelValue: '' },
        slots: {
          default:
            '<option value="a" data-search="RAE-46-12345 C/ Colón 58">Portal A</option>' +
            '<option value="b" data-search="RAE-46-99999 Av. Aragón 3">Portal B</option>',
        },
      })
      await fireEvent.click(getByRole('combobox'))
      const input = document.querySelector('.search-input') as HTMLInputElement

      await fireEvent.update(input, '12345')
      expect(getAllByRole('option').map((o) => o.textContent?.trim())).toEqual(['Portal A'])

      await fireEvent.update(input, 'aragon')
      expect(getAllByRole('option').map((o) => o.textContent?.trim())).toEqual(['Portal B'])
    })

    it('muestra "sin resultados" cuando nada casa y no es creatable', async () => {
      const { getByRole, getByText } = render(BaseSelect, {
        props: { modelValue: 'one', searchable: true },
        slots: { default: slot },
      })
      await fireEvent.click(getByRole('combobox'))
      const input = document.querySelector('.search-input') as HTMLInputElement
      await fireEvent.update(input, 'zzz')
      expect(getByText('Sin resultados')).toBeTruthy()
    })
  })

  describe('creatable', () => {
    it('ofrece crear lo tecleado cuando no existe y emite el texto', async () => {
      const { getByRole, emitted } = render(BaseSelect, {
        props: {
          modelValue: 'one',
          searchable: true,
          creatable: true,
          createLabel: 'Crear marca',
        },
        slots: { default: slot },
      })
      await fireEvent.click(getByRole('combobox'))
      const input = document.querySelector('.search-input') as HTMLInputElement
      await fireEvent.update(input, 'Otis')

      const crear = document.querySelector('.option--create') as HTMLElement
      expect(crear.textContent).toContain('Crear marca')
      expect(crear.textContent).toContain('Otis')

      await fireEvent.click(crear)
      expect(emitted().create?.[0]).toEqual(['Otis'])
    })

    it('no ofrece crear si el texto ya existe como opción (ignora mayúsculas)', async () => {
      const { getByRole } = render(BaseSelect, {
        props: { modelValue: 'one', searchable: true, creatable: true },
        slots: { default: slot },
      })
      await fireEvent.click(getByRole('combobox'))
      const input = document.querySelector('.search-input') as HTMLInputElement
      await fireEvent.update(input, 'tWo')
      expect(document.querySelector('.option--create')).toBeNull()
    })

    it('Enter sin coincidencias crea en lugar de seleccionar', async () => {
      const { getByRole, emitted } = render(BaseSelect, {
        props: { modelValue: 'one', searchable: true, creatable: true },
        slots: { default: slot },
      })
      await fireEvent.click(getByRole('combobox'))
      const input = document.querySelector('.search-input') as HTMLInputElement
      await fireEvent.update(input, 'Nueva')
      await fireEvent.keyDown(input, { key: 'Enter' })

      expect(emitted().create?.[0]).toEqual(['Nueva'])
      expect(emitted()['update:modelValue']).toBeUndefined()
    })

    it('Enter con coincidencias selecciona la primera y no crea', async () => {
      const { getByRole, emitted } = render(BaseSelect, {
        props: { modelValue: 'one', searchable: true, creatable: true },
        slots: { default: slot },
      })
      await fireEvent.click(getByRole('combobox'))
      const input = document.querySelector('.search-input') as HTMLInputElement
      await fireEvent.update(input, 'Tw')
      await fireEvent.keyDown(input, { key: 'Enter' })

      expect(emitted()['update:modelValue']?.[0]).toEqual(['two'])
      expect(emitted().create).toBeUndefined()
    })
  })
})
