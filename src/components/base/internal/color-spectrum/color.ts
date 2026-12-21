/**
 * Conversiones de color para el selector libre de `BaseColorPicker`.
 *
 * En HSV y no en HSL porque es lo que pinta el cuadrado: a lo ancho la
 * saturación, a lo alto el brillo, y el tono en la barra de debajo. El valor
 * sale siempre como `#rrggbb` en minúsculas.
 */

export interface Hsv {
  /** Tono, 0–360. */
  h: number
  /** Saturación, 0–1. */
  s: number
  /** Brillo, 0–1. */
  v: number
}

/**
 * Lo que alguien escribe, a `#rrggbb`: con o sin almohadilla, en mayúsculas, o
 * la forma corta (`#18a`). `null` si no es un color.
 */
export function normalizeHex(text: string | null | undefined): string | null {
  const clean = (text ?? '').trim().replace(/^#/, '').toLowerCase()
  if (/^[0-9a-f]{3}$/.test(clean)) {
    return `#${[...clean].map((c) => c + c).join('')}`
  }
  return /^[0-9a-f]{6}$/.test(clean) ? `#${clean}` : null
}

export function hexToHsv(hex: string): Hsv {
  const n = normalizeHex(hex) ?? '#000000'
  const r = parseInt(n.slice(1, 3), 16) / 255
  const g = parseInt(n.slice(3, 5), 16) / 255
  const b = parseInt(n.slice(5, 7), 16) / 255
  const max = Math.max(r, g, b)
  const d = max - Math.min(r, g, b)
  let h = 0
  if (d) {
    if (max === r) h = ((g - b) / d) % 6
    else if (max === g) h = (b - r) / d + 2
    else h = (r - g) / d + 4
    h *= 60
    if (h < 0) h += 360
  }
  return { h, s: max ? d / max : 0, v: max }
}

export function hsvToHex({ h, s, v }: Hsv): string {
  const channel = (n: number) => {
    const k = (n + h / 60) % 6
    const value = v - v * s * Math.max(0, Math.min(k, 4 - k, 1))
    return Math.round(value * 255)
      .toString(16)
      .padStart(2, '0')
  }
  return `#${channel(5)}${channel(3)}${channel(1)}`
}
