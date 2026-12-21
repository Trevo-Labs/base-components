import { render, fireEvent } from '@testing-library/vue'
import { nextTick } from 'vue'
import { afterEach, describe, it, expect, vi } from 'vitest'
import BaseTabs, { type Tab } from './base-tabs.vue'

const tabs: Tab[] = [
  { key: 'general', label: 'General' },
  { key: 'documentos', label: 'Documentos' },
  { key: 'historial', label: 'Historial' },
]

describe('BaseTabs', () => {
  it('renderiza una pestaña por cada tab recibido', () => {
    const { getByText } = render(BaseTabs, { props: { tabs, modelValue: 'general' } })
    expect(getByText('General')).toBeTruthy()
    expect(getByText('Documentos')).toBeTruthy()
    expect(getByText('Historial')).toBeTruthy()
  })

  it('marca visualmente el tab activo según modelValue', () => {
    const { getByText } = render(BaseTabs, { props: { tabs, modelValue: 'documentos' } })
    const activo = getByText('Documentos') as HTMLButtonElement
    const inactivo = getByText('General') as HTMLButtonElement

    expect(activo.classList.contains('tab--active')).toBe(true)
    expect(activo.getAttribute('aria-selected')).toBe('true')
    expect(inactivo.classList.contains('tab--active')).toBe(false)
    expect(inactivo.getAttribute('aria-selected')).toBe('false')
  })

  it('emite update:modelValue con la key del tab al hacer click', async () => {
    const { getByText, emitted } = render(BaseTabs, { props: { tabs, modelValue: 'general' } })

    await fireEvent.click(getByText('Historial'))

    expect(emitted()['update:modelValue']).toBeTruthy()
    expect(emitted()['update:modelValue'][0]).toEqual(['historial'])
  })

  it('no renderiza las pestañas marcadas como hidden', () => {
    const tabsConOculta: Tab[] = [...tabs, { key: 'oculto', label: 'Oculto', hidden: true }]
    const { queryByText } = render(BaseTabs, {
      props: { tabs: tabsConOculta, modelValue: 'general' },
    })

    expect(queryByText('Oculto')).toBeNull()
  })

  it('la deshabilitada se ve pero no se pulsa ni navega', async () => {
    const withDisabled: Tab[] = [
      ...tabs,
      { key: 'pagos', label: 'Pagos', to: '/pagos', disabled: true, disabledHint: 'Próximamente' },
    ]
    const { getByText, emitted } = render(BaseTabs, {
      props: { tabs: withDisabled, modelValue: 'general' },
    })
    const disabledTab = getByText('Pagos')

    expect(disabledTab.tagName).toBe('SPAN')
    expect(disabledTab.getAttribute('aria-disabled')).toBe('true')
    expect(disabledTab.getAttribute('title')).toBe('Próximamente')
    expect(disabledTab.classList.contains('tab--disabled')).toBe(true)
    await fireEvent.click(disabledTab)
    expect(emitted()['update:modelValue']).toBeUndefined()
  })

  it('pinta el número en rojo en las pestañas con tone danger, y solo en esas', () => {
    const withAlert: Tab[] = [
      { key: 'notas', label: 'Notas', count: 1 },
      { key: 'incidencias', label: 'Incidencias', count: 1, tone: 'danger' },
    ]
    const { container } = render(BaseTabs, { props: { tabs: withAlert, modelValue: 'notas' } })
    const counts = [...container.querySelectorAll('.count')]

    expect(counts.map((n) => n.classList.contains('count--danger'))).toEqual([false, true])
  })

  it('el número sigue fuera del nombre accesible aunque vaya en rojo', () => {
    const { getByRole } = render(BaseTabs, {
      props: { tabs: [{ key: 'incidencias', label: 'Incidencias', count: 2, tone: 'danger' }] },
    })

    expect(getByRole('tab', { name: 'Incidencias' })).toBeTruthy()
  })

  /**
   * Tira más ancha que la pantalla. jsdom no maqueta: se le dan a mano las
   * medidas de una tira que desborda (scrollWidth > clientWidth) y se espía
   * `scrollIntoView`, que jsdom ni siquiera trae.
   */
  describe('cuando no caben', () => {
    const manyTabs: Tab[] = Array.from({ length: 7 }, (_, i) => ({
      key: `p${i}`,
      label: `Pestaña ${i}`,
    }))

    function fakeStrip(sizes: { scrollWidth: number; clientWidth: number }) {
      vi.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockReturnValue(sizes.scrollWidth)
      vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(sizes.clientWidth)
      const scrollIntoView = vi.fn()
      HTMLElement.prototype.scrollIntoView = scrollIntoView
      return scrollIntoView
    }

    afterEach(() => {
      vi.restoreAllMocks()
      delete (HTMLElement.prototype as Partial<HTMLElement>).scrollIntoView
    })

    it('al montar trae la activa a la vista, sin mover la página en vertical', () => {
      const scrollIntoView = fakeStrip({ scrollWidth: 900, clientWidth: 390 })
      const { getByRole } = render(BaseTabs, { props: { tabs: manyTabs, modelValue: 'p6' } })

      expect(scrollIntoView).toHaveBeenCalledTimes(1)
      expect(scrollIntoView.mock.contexts[0]).toBe(getByRole('tab', { name: 'Pestaña 6' }))
      expect(scrollIntoView).toHaveBeenCalledWith({ block: 'nearest', inline: 'nearest' })
    })

    it('al cambiar de pestaña trae la nueva', async () => {
      const scrollIntoView = fakeStrip({ scrollWidth: 900, clientWidth: 390 })
      const { getByRole, rerender } = render(BaseTabs, {
        props: { tabs: manyTabs, modelValue: 'p0' },
      })
      scrollIntoView.mockClear()

      await rerender({ tabs: manyTabs, modelValue: 'p5' })
      await Promise.resolve()

      expect(scrollIntoView).toHaveBeenCalledTimes(1)
      expect(scrollIntoView.mock.contexts[0]).toBe(getByRole('tab', { name: 'Pestaña 5' }))
    })

    it('si caben todas no toca nada', () => {
      const scrollIntoView = fakeStrip({ scrollWidth: 600, clientWidth: 600 })
      render(BaseTabs, { props: { tabs: manyTabs, modelValue: 'p6' } })

      expect(scrollIntoView).not.toHaveBeenCalled()
    })

    it('difumina el borde por el que quedan pestañas', async () => {
      fakeStrip({ scrollWidth: 900, clientWidth: 390 })
      const { getByRole } = render(BaseTabs, { props: { tabs: manyTabs, modelValue: 'p0' } })
      const strip = getByRole('tablist')
      await nextTick()

      expect(strip.classList).toContain('scroll-strip--more-end')
      expect(strip.classList).not.toContain('scroll-strip--more-start')
    })

    it('al deslizar hasta el final, el difuminado pasa al otro lado', async () => {
      fakeStrip({ scrollWidth: 900, clientWidth: 390 })
      const { getByRole } = render(BaseTabs, { props: { tabs: manyTabs, modelValue: 'p0' } })
      const strip = getByRole('tablist')

      vi.spyOn(strip, 'scrollLeft', 'get').mockReturnValue(510)
      await fireEvent.scroll(strip)

      expect(strip.classList).toContain('scroll-strip--more-start')
      expect(strip.classList).not.toContain('scroll-strip--more-end')
    })

    it('cabiendo, ni difuminado', () => {
      fakeStrip({ scrollWidth: 600, clientWidth: 600 })
      const { getByRole } = render(BaseTabs, { props: { tabs: manyTabs, modelValue: 'p0' } })
      const strip = getByRole('tablist')

      expect(strip.className).not.toMatch(/scroll-strip--more-/)
    })
  })
})
