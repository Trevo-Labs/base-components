import { render } from '@testing-library/vue'
import { describe, it, expect } from 'vitest'
import { Users } from 'lucide-vue-next'
import BaseBox from './base-box.vue'

describe('BaseBox', () => {
  it('renderiza el contenido del slot default', () => {
    const { getByText } = render(BaseBox, { slots: { default: 'Contenido' } })
    expect(getByText('Contenido')).toBeTruthy()
  })

  it('renderiza el título cuando se pasa la prop title', () => {
    const { getByText, container } = render(BaseBox, {
      props: { title: 'Mi título' },
      slots: { default: 'x' },
    })
    expect(getByText('Mi título')).toBeTruthy()
    expect(container.querySelector('.title')).not.toBeNull()
  })

  it('no renderiza la cabecera si no hay título ni slot header', () => {
    const { container } = render(BaseBox, { slots: { default: 'x' } })
    expect(container.querySelector('.header')).toBeNull()
  })

  it('renderiza el slot header en lugar del título por defecto', () => {
    const { getByText, container } = render(BaseBox, {
      props: { title: 'Ignorado' },
      slots: { header: '<strong>Cabecera custom</strong>', default: 'x' },
    })
    expect(getByText('Cabecera custom')).toBeTruthy()
    expect(container.querySelector('.title')).toBeNull()
  })

  it('renderiza la cabecera si solo se pasa el slot header (sin title)', () => {
    const { container } = render(BaseBox, {
      slots: { header: 'Solo header', default: 'x' },
    })
    expect(container.querySelector('.header')).not.toBeNull()
  })

  it('no renderiza el body si no hay slot default', () => {
    const { container } = render(BaseBox, { props: { title: 'Solo título' } })
    expect(container.querySelector('.body')).toBeNull()
  })

  it('no aplica la clase flush por defecto', () => {
    const { container } = render(BaseBox, { slots: { default: 'x' } })
    const body = container.querySelector('.body') as HTMLElement
    expect(body.classList.contains('body--flush')).toBe(false)
  })

  it('aplica la clase flush cuando la prop flush es true', () => {
    const { container } = render(BaseBox, {
      props: { flush: true },
      slots: { default: 'x' },
    })
    const body = container.querySelector('.body') as HTMLElement
    expect(body.classList.contains('body--flush')).toBe(true)
  })

  it('es md por defecto y compacta con size="sm"', async () => {
    const { container, rerender } = render(BaseBox, { slots: { default: 'x' } })
    expect(container.querySelector('.base-box--md')).toBeTruthy()
    await rerender({ size: 'sm' })
    expect(container.querySelector('.base-box--sm')).toBeTruthy()
  })

  it('pinta el subtítulo bajo el título', () => {
    const { getByText } = render(BaseBox, {
      props: { title: 'Contactos', subtitle: '3 personas' },
    })
    expect(getByText('Contactos')).toBeTruthy()
    expect(getByText('3 personas')).toBeTruthy()
  })

  it('pinta el icono con su tono, oculto a lectores de pantalla', () => {
    const { container } = render(BaseBox, {
      props: { title: 'Contactos', icon: Users, tone: 'teal' },
    })
    const icon = container.querySelector('.icon')
    expect(icon?.classList.contains('icon--teal')).toBe(true)
    expect(icon?.getAttribute('aria-hidden')).toBe('true')
  })

  it('pinta las acciones a la derecha de la cabecera', () => {
    const { getByRole } = render(BaseBox, {
      props: { title: 'Contactos' },
      slots: { actions: '<button>Añadir</button>' },
    })
    expect(getByRole('button', { name: 'Añadir' })).toBeTruthy()
  })
})
