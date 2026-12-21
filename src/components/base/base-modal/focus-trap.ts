/** Lo que el tabulador recorre: lo visible que no está deshabilitado ni fuera del orden. */
const FOCUSABLE = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]',
  '[contenteditable="true"]',
].join(',')

export function listFocusable(root: HTMLElement): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    (el) => el.tabIndex >= 0 && (typeof el.checkVisibility !== 'function' || el.checkVisibility())
  )
}

/**
 * Trampa de foco para un Tab pulsado dentro de `root`: del último se vuelve al
 * primero y, con Mayúsculas, del primero (o de la propia raíz) al último. En
 * medio no hace nada y el navegador sigue a lo suyo. Para diálogos y paneles
 * teleportados al final de `<body>`, de donde Tab saldría a la barra del
 * navegador.
 */
export function trapTab(event: KeyboardEvent, root: HTMLElement) {
  const items = listFocusable(root)
  const first = items[0]
  const last = items[items.length - 1]
  if (!first || !last) return
  const active = document.activeElement
  let target: HTMLElement | null = null
  if (event.shiftKey && (active === first || active === root)) target = last
  else if (!event.shiftKey && active === last) target = first
  if (!target) return
  event.preventDefault()
  target.focus()
}
