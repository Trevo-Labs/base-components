import { describe, it, expect } from 'vitest'
import { formatMonthYear, parseIsoDay, parseTypedDate, toIsoDay } from './date-utils'

describe('parseTypedDate', () => {
  it('entiende la fecha como se escribe en España', () => {
    expect(parseTypedDate('15/3/2019')).toBe('2019-03-15')
    expect(parseTypedDate('15-03-2019')).toBe('2019-03-15')
    expect(parseTypedDate('15.3.2019')).toBe('2019-03-15')
    expect(parseTypedDate(' 2019-03-15 ')).toBe('2019-03-15')
  })

  it('el año con dos cifras cae en el siglo que toca', () => {
    expect(parseTypedDate('1/2/24')).toBe('2024-02-01')
    expect(parseTypedDate('1/2/98')).toBe('1998-02-01')
  })

  it('no acepta días que no existen ni texto suelto', () => {
    expect(parseTypedDate('31/2/2026')).toBeNull()
    expect(parseTypedDate('13/13/2026')).toBeNull()
    expect(parseTypedDate('mañana')).toBeNull()
    expect(parseTypedDate('')).toBeNull()
  })

  it('con hora, la lee si está y si no deja las 00:00', () => {
    expect(parseTypedDate('15/3/2026 9:30', { withTime: true })).toBe('2026-03-15T09:30')
    expect(parseTypedDate('15/3/2026 17.05', { withTime: true })).toBe('2026-03-15T17:05')
    expect(parseTypedDate('15/3/2026', { withTime: true })).toBe('2026-03-15T00:00')
    expect(parseTypedDate('15/3/2026 25:00', { withTime: true })).toBeNull()
  })

  it('un rango son dos fechas, en el orden que vengan', () => {
    expect(parseTypedDate('1/3/2026 - 15/3/2026', { range: true })).toBe('2026-03-01/2026-03-15')
    expect(parseTypedDate('15/3/2026 a 1/3/2026', { range: true })).toBe('2026-03-01/2026-03-15')
    expect(parseTypedDate('1/3/2026–15/3/2026', { range: true })).toBe('2026-03-01/2026-03-15')
    expect(parseTypedDate('1/3/2026', { range: true })).toBe('2026-03-01/2026-03-01')
    expect(parseTypedDate('1/3/2026 - nada', { range: true })).toBeNull()
  })
})

describe('días en local', () => {
  it('toIsoDay no pasa por UTC', () => {
    expect(toIsoDay(new Date(2026, 0, 1, 0, 30))).toBe('2026-01-01')
  })

  it('parseIsoDay ignora la hora y se queda con el primer día de un rango', () => {
    expect(toIsoDay(parseIsoDay('2026-07-02T09:30'))).toBe('2026-07-02')
    expect(toIsoDay(parseIsoDay('2026-07-02/2026-07-15'))).toBe('2026-07-02')
  })

  it('formatMonthYear va con mayúscula', () => {
    expect(formatMonthYear(new Date(2026, 6, 1))).toMatch(/^Julio/)
  })
})
