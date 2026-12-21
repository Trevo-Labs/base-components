import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/vue'
import BaseSignaturePad from './base-signature-pad.vue'

/** jsdom no dibuja: el contexto es un doble que apunta los trazos. */
const ctx = {
  scale: vi.fn(),
  beginPath: vi.fn(),
  moveTo: vi.fn(),
  lineTo: vi.fn(),
  stroke: vi.fn(),
  clearRect: vi.fn(),
  drawImage: vi.fn(),
}

interface Pad {
  clear: () => void
  toDataURL: () => string
}

function mount() {
  let pad!: Pad
  const utils = render({
    components: { BaseSignaturePad },
    template: '<BaseSignaturePad :ref="keep" @change="$emit(\'change\', $event)" />',
    emits: ['change'],
    methods: { keep: (r: Pad | null) => r && (pad = r) },
  })
  return { ...utils, canvas: document.querySelector('canvas')!, pad }
}

async function sign(canvas: HTMLCanvasElement) {
  await fireEvent.pointerDown(canvas, { clientX: 10, clientY: 10 })
  await fireEvent.pointerMove(canvas, { clientX: 30, clientY: 20 })
  await fireEvent.pointerUp(canvas)
}

beforeEach(() => {
  vi.clearAllMocks()
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(ctx as never)
  vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue('data:image/png;base64,AAA')
  HTMLCanvasElement.prototype.setPointerCapture = vi.fn()
})

afterEach(() => vi.restoreAllMocks())

describe('BaseSignaturePad', () => {
  it('vacío enseña la pista, y moverse sin pulsar no es firmar', async () => {
    const { canvas, emitted } = mount()
    await fireEvent.pointerMove(canvas, { clientX: 30, clientY: 20 })

    expect(document.querySelector('.hint')).not.toBeNull()
    expect(ctx.stroke).not.toHaveBeenCalled()
    expect(emitted().change).toBeUndefined()
  })

  it('al trazar avisa una vez, quita la pista y da el PNG', async () => {
    const { canvas, emitted, pad } = mount()
    await sign(canvas)
    await sign(canvas)

    expect(ctx.stroke).toHaveBeenCalledTimes(2)
    expect(emitted().change).toEqual([[true]])
    expect(document.querySelector('.hint')).toBeNull()
    expect(pad.toDataURL()).toBe('data:image/png;base64,AAA')
  })

  it('al soltar deja de trazar', async () => {
    const { canvas } = mount()
    await sign(canvas)
    await fireEvent.pointerMove(canvas, { clientX: 60, clientY: 60 })
    expect(ctx.stroke).toHaveBeenCalledTimes(1)
  })

  it('borrar lo deja como al principio', async () => {
    const { canvas, emitted, pad } = mount()
    await sign(canvas)
    pad.clear()

    expect(ctx.clearRect).toHaveBeenCalled()
    expect(emitted().change).toEqual([[true], [false]])
    expect(await screen.findByText(/firm/i, { selector: '.hint span' })).toBeTruthy()
  })

  // Abrir el teclado de una tablet —o girarla— no puede borrar la firma.
  it('acepta otros textos', () => {
    render(BaseSignaturePad, { props: { hint: 'Sign here', baselineLabel: 'signature' } })
    expect(screen.getByText('Sign here')).toBeTruthy()
    expect(screen.getByText('signature')).toBeTruthy()
  })

  it('al cambiar de tamaño conserva lo firmado', async () => {
    const { canvas } = mount()
    const images: { onload?: () => void; src?: string }[] = []
    vi.stubGlobal(
      'Image',
      class {
        constructor() {
          images.push(this)
        }
      }
    )
    await sign(canvas)
    window.dispatchEvent(new Event('resize'))
    images[0].onload?.()

    expect(images[0].src).toBe('data:image/png;base64,AAA')
    expect(ctx.drawImage).toHaveBeenCalled()
    vi.unstubAllGlobals()
  })
})
