import { describe, it, expect } from 'vitest'
import { hexToHsv, hsvToHex, normalizeHex } from './color'

describe('normalizeHex', () => {
  it('acepta lo que se escribe a mano y lo deja en #rrggbb', () => {
    expect(normalizeHex('#1E3A8A')).toBe('#1e3a8a')
    expect(normalizeHex('1e3a8a')).toBe('#1e3a8a')
    expect(normalizeHex(' #18a ')).toBe('#1188aa')
  })

  it('lo que no es un color es null', () => {
    expect(normalizeHex('')).toBeNull()
    expect(normalizeHex('#12345')).toBeNull()
    expect(normalizeHex('azul')).toBeNull()
    expect(normalizeHex(null)).toBeNull()
  })
})

describe('hex ⇄ hsv', () => {
  it('los primarios y los extremos', () => {
    expect(hexToHsv('#ff0000')).toEqual({ h: 0, s: 1, v: 1 })
    expect(hexToHsv('#00ff00')).toEqual({ h: 120, s: 1, v: 1 })
    expect(hexToHsv('#ffffff')).toEqual({ h: 0, s: 0, v: 1 })
    expect(hexToHsv('#000000')).toEqual({ h: 0, s: 0, v: 0 })
    expect(hsvToHex({ h: 240, s: 1, v: 1 })).toBe('#0000ff')
  })

  it('ida y vuelta sin perder el color', () => {
    for (const hex of ['#1e3a8a', '#b91c1c', '#15803d', '#a16207', '#3f3f46', '#3b5bb5']) {
      expect(hsvToHex(hexToHsv(hex))).toBe(hex)
    }
  })
})
