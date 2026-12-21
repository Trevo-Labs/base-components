import { render } from '@testing-library/vue'
import { describe, it, expect } from 'vitest'
import BaseSkeleton from './base-skeleton.vue'

function mountWith(props: Record<string, unknown> = {}) {
  return render(BaseSkeleton, { props })
}

describe('BaseSkeleton', () => {
  describe('átomo', () => {
    it('pinta una caja de texto por defecto', () => {
      const { container } = mountWith()
      const box = container.querySelector('.base-skeleton')
      expect(box?.className).toContain('base-skeleton--text')
    })

    it.each(['text', 'title', 'circle', 'rect'])('acepta la variante %s', (variant) => {
      const { container } = mountWith({ variant })
      expect(container.querySelector(`.base-skeleton--${variant}`)).toBeTruthy()
    })

    it('aplica el ancho y el alto que se le pasan', () => {
      const { container } = mountWith({ width: '120px', height: '8px' })
      const box = container.querySelector<HTMLElement>('.base-skeleton')
      expect(box?.style.width).toBe('120px')
      expect(box?.style.height).toBe('8px')
    })

    it('pinta una caja por línea y deja la última más corta', () => {
      // Un párrafo real no termina justo al borde: si todas las líneas midiesen
      // lo mismo parecería una tabla, no texto.
      const { container } = mountWith({ lines: 3 })
      const lines = container.querySelectorAll<HTMLElement>('.line')
      expect(lines).toHaveLength(3)
      expect(lines[2].style.width).toBe('60%')
      expect(lines[0].style.width).not.toBe('60%')
    })
  })

  describe('accesibilidad', () => {
    it('anuncia la carga a un lector de pantalla', () => {
      const { getByRole, getByText } = mountWith()
      const status = getByRole('status')
      expect(status.getAttribute('aria-live')).toBe('polite')
      expect(status.getAttribute('aria-busy')).toBe('true')
      expect(getByText('Cargando…')).toBeTruthy()
    })

    it('el texto del anuncio se puede cambiar', () => {
      const { getByText } = mountWith({ label: 'Cargando pedidos…' })
      expect(getByText('Cargando pedidos…')).toBeTruthy()
    })

    // Un preset pinta decenas de cajas. Si cada una anunciase, el lector
    // repetiría «Cargando» una vez por caja.
    it('en modo silent no anuncia nada y se marca como decorativo', () => {
      const { queryByRole, queryByText, container } = mountWith({ silent: true })
      expect(queryByRole('status')).toBeNull()
      expect(queryByText('Cargando…')).toBeNull()
      expect(container.querySelector('.base-skeleton')?.getAttribute('aria-hidden')).toBe('true')
    })

    it('las líneas sueltas son decorativas: el anuncio lo da el contenedor', () => {
      const { container, getByRole } = mountWith({ lines: 2 })
      expect(getByRole('status')).toBeTruthy()
      for (const line of container.querySelectorAll('.line')) {
        expect(line.getAttribute('aria-hidden')).toBe('true')
      }
    })
  })

  describe('presets', () => {
    it('la ficha replica cabecera, acciones y rejilla de campos', () => {
      const { container } = mountWith({ preset: 'detail', rows: 5 })
      expect(container.querySelector('.base-skeleton--detail')).toBeTruthy()
      expect(container.querySelectorAll('.field')).toHaveLength(5)
      expect(container.querySelectorAll('.detail-actions .base-skeleton')).toHaveLength(2)
    })

    it.each([
      ['kpis', '.kpi'],
      ['list', '.list-item'],
    ])('el preset %s pinta las filas que se le piden', (preset, selector) => {
      const { container } = mountWith({ preset, rows: 4 })
      expect(container.querySelectorAll(selector)).toHaveLength(4)
    })

    it('un preset anuncia la carga una sola vez', () => {
      const { getAllByRole, container } = mountWith({ preset: 'detail', rows: 6 })
      expect(getAllByRole('status')).toHaveLength(1)
      // Y todas sus cajas quedan como decorativas.
      const boxes = container.querySelectorAll('.base-skeleton--atom')
      expect(boxes.length).toBeGreaterThan(6)
      for (const box of boxes) {
        expect(box.getAttribute('aria-hidden')).toBe('true')
      }
    })

    it('un preset anidado en otro no vuelve a anunciar', () => {
      const { queryByRole } = mountWith({ preset: 'kpis', silent: true })
      expect(queryByRole('status')).toBeNull()
    })
  })
})
