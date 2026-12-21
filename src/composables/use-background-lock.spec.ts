import { afterEach, describe, it, expect, vi } from 'vitest'
import { cleanup, render } from '@testing-library/vue'
import { defineComponent, h, nextTick, ref, Teleport } from 'vue'
import { useBackgroundLock } from './use-background-lock'

const isShown = ref(true)
const Layer = defineComponent({
  setup() {
    const el = ref<HTMLElement | null>(null)
    useBackgroundLock(el)
    return () =>
      h(Teleport, { to: 'body' }, [
        isShown.value
          ? h('div', { ref: el, id: 'layer' }, [h('div', { role: 'dialog', tabindex: -1 })])
          : null,
      ])
  },
})

describe('useBackgroundLock', () => {
  afterEach(() => {
    // Antes de vaciar el body: el Teleport de la capa quita lo suyo al irse.
    cleanup()
    document.body.innerHTML = ''
    isShown.value = true
  })

  function mountApp() {
    const app = document.createElement('div')
    app.innerHTML = '<button>Guardar</button>'
    document.body.append(app)
    return app
  }

  it('apaga el resto de la página y enfoca el diálogo', async () => {
    const app = mountApp()
    render(Layer)
    await nextTick()
    expect(app.hasAttribute('inert')).toBe(true)
    expect(document.getElementById('layer')!.hasAttribute('inert')).toBe(false)
    expect(document.activeElement?.getAttribute('role')).toBe('dialog')
  })

  it('también lo que se monta después', async () => {
    render(Layer)
    await nextTick()
    const toast = mountApp()
    await vi.waitFor(() => expect(toast.hasAttribute('inert')).toBe(true))
  })

  it('los atajos globales no oyen ninguna tecla', async () => {
    const shortcut = vi.fn()
    document.addEventListener('keydown', shortcut)
    render(Layer)
    await nextTick()
    document.body.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true })
    )
    expect(shortcut).not.toHaveBeenCalled()
    document.removeEventListener('keydown', shortcut)
  })

  it('al quitarse lo deja todo como estaba', async () => {
    const app = mountApp()
    const button = app.querySelector('button')!
    button.focus()
    const alreadyInert = document.createElement('div')
    alreadyInert.setAttribute('inert', '')
    document.body.append(alreadyInert)
    render(Layer)
    await nextTick()

    isShown.value = false
    await nextTick()

    expect(app.hasAttribute('inert')).toBe(false)
    expect(alreadyInert.hasAttribute('inert')).toBe(true)
    expect(document.activeElement).toBe(button)
  })
})
