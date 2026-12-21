import { onBeforeUnmount, watch, type Ref } from 'vue'

/**
 * Mientras `layer` esté puesta, solo existe ella: el resto de la página no se
 * pulsa, no se enfoca y no oye el teclado.
 *
 * Para el modal del que no se sale (`BaseModal` con `mandatory`). Los demás no
 * lo necesitan: su velo tapa el ratón y se cierran cuando se quiera. Aquí el
 * tabulador llegaría a los botones de debajo, y un atajo global abriría algo
 * por detrás.
 *
 * `layer` tiene que ser hija directa de `<body>` (un `Teleport`).
 */
export function useBackgroundLock(layer: Readonly<Ref<HTMLElement | null>>) {
  let disabled: Element[] = []
  let watcher: MutationObserver | undefined
  let focusedBefore: HTMLElement | null = null

  function disableOthers(current: HTMLElement) {
    for (const child of document.body.children) {
      if (child === current || child.hasAttribute('inert')) continue
      child.setAttribute('inert', '')
      disabled.push(child)
    }
  }

  /**
   * Los atajos globales escuchan en `document`: no les llega ninguna tecla. Lo
   * que hace el navegador (tabular, pulsar el botón enfocado, recargar) no pasa
   * por aquí y sigue funcionando.
   */
  function silenceKeyboard(e: KeyboardEvent) {
    e.stopPropagation()
  }

  function release() {
    watcher?.disconnect()
    watcher = undefined
    window.removeEventListener('keydown', silenceKeyboard, true)
    for (const child of disabled) child.removeAttribute('inert')
    disabled = []
    focusedBefore?.focus?.()
    focusedBefore = null
  }

  watch(
    layer,
    (current) => {
      release()
      if (!current) return
      focusedBefore = document.activeElement instanceof HTMLElement ? document.activeElement : null
      disableOthers(current)
      // Lo que se monte después en el body (un toast, un menú) tampoco.
      watcher = new MutationObserver(() => disableOthers(current))
      watcher.observe(document.body, { childList: true })
      window.addEventListener('keydown', silenceKeyboard, true)
      // El diálogo y no su botón: quien estuviera escribiendo lo pulsaría sin
      // querer con el siguiente espacio.
      current.querySelector<HTMLElement>('[role="dialog"]')?.focus()
    },
    { flush: 'post' }
  )

  onBeforeUnmount(release)
}
