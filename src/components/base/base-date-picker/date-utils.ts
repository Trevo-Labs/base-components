/**
 * Fechas de calendario para BaseDatePicker, en local y sin librería.
 *
 * Con `toISOString()` (o leyendo `AAAA-MM-DD` con `new Date`) se pasa por UTC, y
 * de madrugada sale el día de al lado: aquí todo va en hora local.
 */

/** Idioma de los nombres de mes y del formato de fecha. Cámbialo en cada proyecto. */
export const DATE_LOCALE = 'es-ES'

const pad = (n: number) => String(n).padStart(2, '0')

/** `AAAA-MM-DD` de una fecha, en local (no `toISOString()`, que pasa a UTC). */
export function toIsoDay(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

/**
 * Un valor del picker a fecha local: ignora la hora (`T09:30`) y, en un rango
 * (`desde/hasta`), se queda con el primer día.
 */
export function parseIsoDay(iso: string): Date {
  const [y, m, d] = iso.split('/')[0].split('T')[0].split('-').map(Number)
  return new Date(y, (m ?? 1) - 1, d ?? 1)
}

export function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1)
}

export function addMonths(date: Date, months: number): Date {
  return new Date(date.getFullYear(), date.getMonth() + months, 1)
}

/** «2/7/2026». */
export function formatDay(date: Date): string {
  return date.toLocaleDateString(DATE_LOCALE)
}

/** «Julio de 2026», con mayúscula: va de título. */
export function formatMonthYear(date: Date): string {
  const text = date.toLocaleDateString(DATE_LOCALE, { month: 'long', year: 'numeric' })
  return text.charAt(0).toUpperCase() + text.slice(1)
}

/**
 * Un rango de días, corto y sin repetir lo que comparten: «1 ene – 30 nov
 * 2026», «1–30 nov 2026». Los días, `AAAA-MM-DD`.
 */
export function formatShortRange(from: string, to: string): string {
  return new Intl.DateTimeFormat(DATE_LOCALE, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).formatRange(parseIsoDay(from), parseIsoDay(to))
}

/**
 * Lo que alguien teclea en el calendario, a fecha ISO.
 *
 * Moverse de mes en mes hasta una fecha de hace años son decenas de clics.
 * Escribirla es lo natural para quien tiene el papel delante, y se acepta como
 * se escribe en España: «15/3/2019», «15-03-19», «15.3.2019» o el ISO
 * «2019-03-15». Con hora, «15/3/2019 9:30». En un rango, dos fechas separadas
 * por un guion o «a» («1/3/2026 - 15/3/2026»).
 *
 * Devuelve `null` si no es una fecha que exista (el 31/2 no vale).
 */
export function parseTypedDate(
  text: string,
  options: { withTime?: boolean; range?: boolean } = {}
): string | null {
  const clean = text.trim()
  if (!clean) return null

  if (options.range) {
    const parts = clean.split(/\s+(?:-|–|a|al|to)\s+|\s*[–]\s*/i).filter(Boolean)
    if (parts.length === 1) {
      const day = parseTypedDay(parts[0])
      return day ? `${day}/${day}` : null
    }
    if (parts.length !== 2) return null
    const [a, b] = parts.map((p) => parseTypedDay(p))
    if (!a || !b) return null
    return a <= b ? `${a}/${b}` : `${b}/${a}`
  }

  if (options.withTime) {
    const match = clean.match(/^(.+?)[\sT]+(\d{1,2})[:.h](\d{2})$/i)
    const day = parseTypedDay(match ? match[1] : clean)
    if (!day) return null
    const h = match ? Number(match[2]) : 0
    const min = match ? Number(match[3]) : 0
    if (h > 23 || min > 59) return null
    return `${day}T${pad(h)}:${pad(min)}`
  }

  return parseTypedDay(clean)
}

function parseTypedDay(text: string): string | null {
  const t = text.trim()
  let d: number, m: number, y: number
  const iso = t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/)
  const es = t.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2}|\d{4})$/)
  if (iso) {
    ;[y, m, d] = [Number(iso[1]), Number(iso[2]), Number(iso[3])]
  } else if (es) {
    ;[d, m, y] = [Number(es[1]), Number(es[2]), Number(es[3])]
    // Dos cifras: 00-69 son 2000-2069 y 70-99, 1970-1999.
    if (es[3].length === 2) y += y < 70 ? 2000 : 1900
  } else {
    return null
  }
  const date = new Date(y, m - 1, d)
  if (date.getFullYear() !== y || date.getMonth() !== m - 1 || date.getDate() !== d) return null
  return `${y}-${pad(m)}-${pad(d)}`
}
