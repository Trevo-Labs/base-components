import { fireEvent, render } from '@testing-library/vue'
import { describe, it, expect, vi } from 'vitest'
import { defineComponent, nextTick, ref } from 'vue'
import BaseSelect from '../base-select/base-select.vue'

import BaseModal from './base-modal.vue'

function renderModal(props: Record<string, unknown> = {}, slots: Record<string, unknown> = {}) {
  return render(BaseModal, {
    props: { modelValue: true, title: 'Título de prueba', ...props },
    slots,
  })
}

describe('BaseModal', () => {
  it('renderiza el diálogo, el título y el contenido cuando modelValue es true', () => {
    const { getByRole, getByText } = renderModal({}, { default: 'Contenido del modal' })

    expect(getByRole('dialog')).toBeTruthy()
    expect(getByText('Título de prueba')).toBeTruthy()
    expect(getByText('Contenido del modal')).toBeTruthy()
  })

  it('no renderiza nada cuando modelValue es false', () => {
    const { queryByRole } = renderModal({ modelValue: false })

    expect(queryByRole('dialog')).toBeNull()
  })

  it('emite update:modelValue(false) al pulsar el botón de cerrar', async () => {
    const { getByRole, emitted } = renderModal()

    await fireEvent.click(getByRole('button', { name: 'Cerrar' }))

    expect(emitted()['update:modelValue']?.[0]).toEqual([false])
  })

  it('emite el cierre al hacer click en el backdrop', async () => {
    const { baseElement, emitted } = renderModal()

    const overlay = baseElement.querySelector('.base-modal-overlay') as HTMLElement
    expect(overlay).not.toBeNull()
    await fireEvent.click(overlay)

    expect(emitted()['update:modelValue']?.[0]).toEqual([false])
  })

  it('no emite el cierre al hacer click dentro del modal', async () => {
    const { getByRole, emitted } = renderModal()

    await fireEvent.click(getByRole('dialog'))

    expect(emitted()['update:modelValue']).toBeUndefined()
  })

  it('no cierra por backdrop cuando closeOnBackdrop es false', async () => {
    const { baseElement, emitted } = renderModal({ closeOnBackdrop: false })

    const overlay = baseElement.querySelector('.base-modal-overlay') as HTMLElement
    await fireEvent.click(overlay)

    expect(emitted()['update:modelValue']).toBeUndefined()
  })

  it('se anuncia con su título', () => {
    const { getByRole } = renderModal()

    expect(getByRole('dialog', { name: 'Título de prueba' })).toBeTruthy()
  })

  it('emite el cierre al pulsar Escape, también con closeOnBackdrop a false', async () => {
    const { getByRole, emitted } = renderModal({ closeOnBackdrop: false })

    await fireEvent.keyDown(getByRole('dialog'), { key: 'Escape' })

    expect(emitted()['update:modelValue']?.[0]).toEqual([false])
  })

  it('Escape con un select abierto dentro cierra el panel y no el modal', async () => {
    const onClose = vi.fn()
    const Host = defineComponent({
      components: { BaseModal, BaseSelect },
      setup: () => ({ value: ref('one'), onClose }),
      template: `
        <BaseModal :model-value="true" title="Con select" @update:model-value="onClose">
          <BaseSelect v-model="value" aria-label="Opción">
            <option value="one">One</option>
            <option value="two">Two</option>
          </BaseSelect>
        </BaseModal>`,
    })
    const { getByRole, queryByRole } = render(Host)

    const trigger = getByRole('combobox')
    await fireEvent.click(trigger)
    expect(queryByRole('listbox')).not.toBeNull()

    await fireEvent.keyDown(trigger, { key: 'Escape' })

    expect(queryByRole('listbox')).toBeNull()
    expect(onClose).not.toHaveBeenCalled()
  })

  describe('foco', () => {
    function renderWithOpener() {
      const opener = document.createElement('button')
      opener.textContent = 'Abrir'
      document.body.appendChild(opener)
      opener.focus()
      const view = renderModal(
        { modelValue: false },
        { default: '<input aria-label="Nombre" />', footer: '<button>Guardar</button>' }
      )
      return { opener, ...view }
    }

    it('entra en el diálogo al abrir y vuelve a quien lo abrió al cerrar', async () => {
      const { opener, getByRole, rerender, unmount } = renderWithOpener()

      await rerender({ modelValue: true })
      await nextTick()
      expect(getByRole('dialog').contains(document.activeElement)).toBe(true)

      await rerender({ modelValue: false })
      await nextTick()
      expect(document.activeElement).toBe(opener)

      unmount()
      opener.remove()
    })

    it('Tab no sale del diálogo: del último vuelve al primero y al revés', async () => {
      const { opener, getByRole, rerender, unmount } = renderWithOpener()
      await rerender({ modelValue: true })
      await nextTick()

      const first = getByRole('button', { name: 'Cerrar' })
      const last = getByRole('button', { name: 'Guardar' })

      last.focus()
      await fireEvent.keyDown(last, { key: 'Tab' })
      expect(document.activeElement).toBe(first)

      await fireEvent.keyDown(first, { key: 'Tab', shiftKey: true })
      expect(document.activeElement).toBe(last)

      unmount()
      opener.remove()
    })
  })

  it('renderiza el slot footer solo cuando se proporciona', () => {
    const withFooter = renderModal({}, { footer: '<button>Guardar</button>' })
    expect(withFooter.getByText('Guardar')).toBeTruthy()
    expect(withFooter.baseElement.querySelector('.footer')).not.toBeNull()
    withFooter.unmount()

    const withoutFooter = renderModal()
    expect(withoutFooter.baseElement.querySelector('.footer')).toBeNull()
  })
})
