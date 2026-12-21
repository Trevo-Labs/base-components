import { fireEvent, render, waitFor } from '@testing-library/vue'
import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest'
import { defineComponent, h, nextTick, onMounted, ref } from 'vue'
import BaseSelect from '../base-select/base-select.vue'
import { useConfirm } from '@/composables/use-confirm'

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

  it('se anuncia con su título', () => {
    const { getByRole } = renderModal()

    expect(getByRole('dialog', { name: 'Título de prueba' })).toBeTruthy()
  })

  it('emite update:modelValue(false) al pulsar el botón de cerrar', async () => {
    const { getByRole, emitted } = renderModal()

    await fireEvent.click(getByRole('button', { name: 'Cerrar' }))

    expect(emitted()['update:modelValue']?.[0]).toEqual([false])
  })

  it('el texto del botón de cerrar se puede cambiar', () => {
    const { getByRole } = renderModal({ closeLabel: 'Close' })

    expect(getByRole('button', { name: 'Close' })).toBeTruthy()
  })

  // Lo que protege el formulario a medio rellenar: pinchar fuera no lo tira.
  it('por defecto no cierra al hacer click en el backdrop', async () => {
    const { baseElement, emitted } = renderModal()

    const overlay = baseElement.querySelector('.base-modal-overlay') as HTMLElement
    expect(overlay).not.toBeNull()
    await fireEvent.click(overlay)

    expect(emitted()['update:modelValue']).toBeUndefined()
  })

  it('con closeOnBackdrop cierra al hacer click en el backdrop', async () => {
    const { baseElement, emitted } = renderModal({ closeOnBackdrop: true })

    await fireEvent.click(baseElement.querySelector('.base-modal-overlay') as HTMLElement)

    expect(emitted()['update:modelValue']?.[0]).toEqual([false])
  })

  it('no emite el cierre al hacer click dentro del modal', async () => {
    const { getByRole, emitted } = renderModal({ closeOnBackdrop: true })

    await fireEvent.click(getByRole('dialog'))

    expect(emitted()['update:modelValue']).toBeUndefined()
  })

  it('renderiza el slot footer solo cuando se proporciona', () => {
    const withFooter = renderModal({}, { footer: '<button>Guardar</button>' })
    expect(withFooter.getByText('Guardar')).toBeTruthy()
    expect(withFooter.baseElement.querySelector('.footer')).not.toBeNull()
    withFooter.unmount()

    const withoutFooter = renderModal()
    expect(withoutFooter.baseElement.querySelector('.footer')).toBeNull()
  })

  it('pinta el icono del slot icon delante del título', () => {
    const { baseElement } = renderModal({}, { icon: '<svg data-testid="icono" />' })

    expect(baseElement.querySelector('.title .icon [data-testid="icono"]')).not.toBeNull()
  })

  describe('Escape', () => {
    const { requestConfirm, resolveConfirm } = useConfirm()
    afterEach(() => resolveConfirm(false))

    it('cierra igual que la X', async () => {
      const { getByRole, emitted } = renderModal()

      await fireEvent.keyDown(getByRole('dialog'), { key: 'Escape' })

      expect(emitted()['update:modelValue']?.[0]).toEqual([false])
    })

    it('con una confirmación abierta encima no cierra el de debajo', async () => {
      const { getByRole, emitted } = renderModal()
      void requestConfirm({ title: '¿Seguro?' })

      await fireEvent.keyDown(getByRole('dialog'), { key: 'Escape' })

      expect(emitted()['update:modelValue']).toBeUndefined()
    })

    it('la confirmación (onTop) sí se cierra con Escape', async () => {
      const { getByRole, emitted } = renderModal({ onTop: true })
      void requestConfirm({ title: '¿Seguro?' })

      await fireEvent.keyDown(getByRole('dialog'), { key: 'Escape' })

      expect(emitted()['update:modelValue']?.[0]).toEqual([false])
    })

    it('con un select abierto dentro cierra el panel y no el modal', async () => {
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
  })

  describe('foco', () => {
    // El botón que abre y el modal, como en una vista: v-model de verdad.
    const Host = defineComponent({
      setup() {
        const isOpen = ref(false)
        return () => [
          h('button', { onClick: () => (isOpen.value = true) }, 'Abrir'),
          h(
            BaseModal,
            {
              modelValue: isOpen.value,
              title: 'Título de prueba',
              'onUpdate:modelValue': (value: boolean) => (isOpen.value = value),
            },
            { default: () => h('input', { 'aria-label': 'Nombre' }) }
          ),
        ]
      },
    })

    it('al abrirse lo lleva al diálogo y al cerrarse lo devuelve a quien lo abrió', async () => {
      const { getByRole, queryByRole } = render(Host)
      const open = getByRole('button', { name: 'Abrir' })
      open.focus()

      await fireEvent.click(open)
      await waitFor(() => expect(document.activeElement).toBe(getByRole('dialog')))

      await fireEvent.keyDown(getByRole('dialog'), { key: 'Escape' })
      await waitFor(() => expect(queryByRole('dialog')).toBeNull())
      expect(document.activeElement).toBe(open)
    })

    it('cerrado con la X, también lo devuelve', async () => {
      const { getByRole, queryByRole } = render(Host)
      const open = getByRole('button', { name: 'Abrir' })
      open.focus()

      await fireEvent.click(open)
      await waitFor(() => expect(document.activeElement).toBe(getByRole('dialog')))

      await fireEvent.click(getByRole('button', { name: 'Cerrar' }))
      await waitFor(() => expect(queryByRole('dialog')).toBeNull())
      expect(document.activeElement).toBe(open)
    })

    it('no le quita el foco al campo que el contenido ya ha enfocado', async () => {
      const Focused = defineComponent({
        setup() {
          const field = ref<HTMLInputElement | null>(null)
          onMounted(() => field.value?.focus())
          return () => h('input', { ref: field, 'aria-label': 'Motivo' })
        },
      })
      const { getByRole } = renderModal({}, { default: Focused })

      await waitFor(() => expect(getByRole('dialog')).toBeTruthy())
      await new Promise((resolve) => setTimeout(resolve))
      expect(document.activeElement).toBe(getByRole('textbox', { name: 'Motivo' }))
    })

    it('si se desmonta abierto, devuelve el foco igual', async () => {
      const outside = document.createElement('button')
      document.body.append(outside)
      outside.focus()

      const { getByRole, unmount } = renderModal()
      await waitFor(() => expect(document.activeElement).toBe(getByRole('dialog')))
      unmount()

      expect(document.activeElement).toBe(outside)
      outside.remove()
    })

    it('Tab no sale del diálogo: del último vuelve al primero y al revés', async () => {
      const { getByRole } = renderModal(
        {},
        { default: '<input aria-label="Nombre" />', footer: '<button>Guardar</button>' }
      )
      await nextTick()

      const first = getByRole('button', { name: 'Cerrar' })
      const last = getByRole('button', { name: 'Guardar' })

      last.focus()
      await fireEvent.keyDown(last, { key: 'Tab' })
      expect(document.activeElement).toBe(first)

      await fireEvent.keyDown(first, { key: 'Tab', shiftKey: true })
      expect(document.activeElement).toBe(last)
    })

    describe('trampa de foco', () => {
      // La X va primero; después, el contenido con lo que Tab no debe recorrer al final.
      const content = `
        <input aria-label="Nombre" />
        <button disabled>Deshabilitado</button>
        <span tabindex="-1">Fuera del orden</span>
        <button data-hidden>Oculto</button>
      `

      function pressTab(target: Element, shiftKey = false) {
        const event = new KeyboardEvent('keydown', {
          key: 'Tab',
          shiftKey,
          bubbles: true,
          cancelable: true,
        })
        target.dispatchEvent(event)
        return event
      }

      // jsdom no pinta: lo oculto se marca y checkVisibility lo lee.
      beforeEach(() => {
        Object.defineProperty(HTMLElement.prototype, 'checkVisibility', {
          configurable: true,
          value(this: HTMLElement) {
            return !this.hasAttribute('data-hidden')
          },
        })
      })
      afterEach(() => {
        Reflect.deleteProperty(HTMLElement.prototype, 'checkVisibility')
      })

      it('Tab en el último enfocable vuelve a la X, sin contar lo deshabilitado, fuera del orden u oculto', () => {
        const { getByRole } = renderModal({}, { default: content })
        const name = getByRole('textbox', { name: 'Nombre' })
        name.focus()

        const event = pressTab(name)

        expect(event.defaultPrevented).toBe(true)
        expect(document.activeElement).toBe(getByRole('button', { name: 'Cerrar' }))
      })

      it('Mayúsculas + Tab en la X o en el propio diálogo va al último', () => {
        const { getByRole } = renderModal({}, { default: content })
        const name = getByRole('textbox', { name: 'Nombre' })
        const close = getByRole('button', { name: 'Cerrar' })

        close.focus()
        expect(pressTab(close, true).defaultPrevented).toBe(true)
        expect(document.activeElement).toBe(name)

        const dialog = getByRole('dialog')
        dialog.focus()
        expect(pressTab(dialog, true).defaultPrevented).toBe(true)
        expect(document.activeElement).toBe(name)
      })

      it('entre medias deja hacer al navegador', () => {
        const { getByRole } = renderModal({}, { default: content })
        const close = getByRole('button', { name: 'Cerrar' })
        const name = getByRole('textbox', { name: 'Nombre' })

        close.focus()
        expect(pressTab(close).defaultPrevented).toBe(false)

        name.focus()
        expect(pressTab(name, true).defaultPrevented).toBe(false)
      })
    })
  })

  describe('mandatory', () => {
    it('no tiene X ni cierra con Escape o pinchando fuera', async () => {
      const { queryByRole, baseElement, emitted } = renderModal({
        mandatory: true,
        closeOnBackdrop: true,
      })
      expect(queryByRole('button', { name: 'Cerrar' })).toBeNull()

      await fireEvent.keyDown(document.body, { key: 'Escape' })
      await fireEvent.keyDown(baseElement.querySelector('[role="dialog"]') as HTMLElement, {
        key: 'Escape',
      })
      await fireEvent.click(baseElement.querySelector('.base-modal-overlay') as HTMLElement)
      expect(emitted()['update:modelValue']).toBeUndefined()
    })

    it('va en la capa más alta y lleva nombre para el lector de pantalla', () => {
      const { getByRole, baseElement } = renderModal({ mandatory: true })
      expect(getByRole('dialog', { name: 'Título de prueba' })).toBeTruthy()
      expect(baseElement.querySelector('.base-modal-overlay--mandatory')).not.toBeNull()
    })
  })
})
