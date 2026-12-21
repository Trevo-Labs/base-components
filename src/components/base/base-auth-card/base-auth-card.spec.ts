import { render } from '@testing-library/vue'
import { describe, it, expect } from 'vitest'
import BaseAuthCard from './base-auth-card.vue'

describe('BaseAuthCard', () => {
  it('pinta el logo, el título como h1, el cuerpo y el pie', () => {
    const { getByRole, getByText, container } = render(BaseAuthCard, {
      props: { title: 'Mi aplicación', subtitle: 'Entra con tu cuenta', logo: '/logo.svg' },
      slots: { default: '<form><button>Entrar</button></form>', footer: '<a href="/">Volver</a>' },
    })
    expect(getByRole('heading', { level: 1, name: 'Mi aplicación' })).toBeTruthy()
    expect(getByText('Entra con tu cuenta')).toBeTruthy()
    expect(container.querySelector('img.logo')?.getAttribute('src')).toBe('/logo.svg')
    expect(getByRole('button', { name: 'Entrar' })).toBeTruthy()
    expect(getByRole('link', { name: 'Volver' }).closest('.footer')).toBeTruthy()
  })

  it('sin logo ni pie no pinta ni la imagen ni el footer', () => {
    const { container } = render(BaseAuthCard, { props: { title: 'Entrar' } })
    expect(container.querySelector('img')).toBeNull()
    expect(container.querySelector('footer')).toBeNull()
  })

  it('el slot logo sustituye a la imagen', () => {
    const { getByText } = render(BaseAuthCard, {
      props: { title: 'Entrar' },
      slots: { logo: '<span>LOGO</span>' },
    })
    expect(getByText('LOGO')).toBeTruthy()
  })
})
