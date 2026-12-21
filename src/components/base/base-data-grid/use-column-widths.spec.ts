import { describe, it, expect } from 'vitest'
import { computeTracks, MIN_WIDTH, DEFAULT_CAP } from './use-column-widths'

const columnas = [{ key: 'descripcion' }, { key: 'fecha' }, { key: 'estado', width: '110px' }]

/** Los px de un track («240px» o «minmax(240px, 1fr)»). */
const px = (track: string) => Number.parseFloat(track.replace('minmax(', ''))
/** El peso `fr` de un track («minmax(240px, 3fr)» → 3). */
const fr = (track: string) => Number.parseFloat(track.split(',')[1] ?? '0')
const suma = (ns: number[]) => ns.reduce((s, n) => s + n, 0)

describe('computeTracks', () => {
  it('sin medidas reparte a partes iguales, como siempre', () => {
    expect(computeTracks(columnas, {}, 1000)).toEqual(['minmax(0, 1fr)', 'minmax(0, 1fr)', '110px'])
    expect(computeTracks([{ key: 'a', flex: 2 }], {}, 0)).toEqual(['minmax(0, 2fr)'])
  })

  it('con sitio de sobra se reparte entre todas en proporción a su ancho, no a una sola', () => {
    const tracks = computeTracks(columnas, { descripcion: 240, fecha: 96 }, 1000)
    // Cada una con su natural como suelo, y el sobrante lo reparte el navegador
    // con un `fr` proporcional a ese ancho: la misma proporción que tenían.
    expect(tracks).toEqual(['minmax(240px, 240fr)', 'minmax(96px, 96fr)', '110px'])
  })

  it('con sitio de sobra, lo que el tope cortaba se ve entero antes de repartir', () => {
    // Una lista en una pantalla ancha: el producto con tope de 240 y un nombre de
    // 420; la descripción, flexible, con 380 de texto.
    const cols = [
      { key: 'desc', flex: 2 },
      { key: 'producto', maxWidth: '240px' },
      { key: 'gravedad' },
      { key: 'estado' },
    ]
    const naturales = { desc: 380, producto: 420, gravedad: 106, estado: 173 }
    const tracks = computeTracks(cols, naturales, 1100)
    const [desc, producto, gravedad, estado] = tracks.map(px)
    // Lo que piden todas a su natural (1079) cabe en 1100: nadie se corta, y
    // los suelos no pasan del disponible (la tabla no se sale de la caja).
    expect(producto).toBe(420)
    expect(desc).toBe(380)
    expect(gravedad).toBe(106)
    expect(estado).toBe(173)
    expect(suma(tracks.map(px))).toBeLessThanOrEqual(1100)
    // El sobrante, en proporción al contenido: `flex: 2` no cuenta aquí.
    expect(fr(tracks[0]!)).toBe(380)
  })

  it('con sitio justo el tope manda: cede antes la que lo lleva', () => {
    const cols = [
      { key: 'desc', flex: 2 },
      { key: 'producto', maxWidth: '240px' },
      { key: 'estado' },
    ]
    // 580 → tope general 232: a su tope (232 + 240 + 120) no caben todas.
    const naturales = { desc: 600, producto: 420, estado: 120 }
    const [desc, producto, estado] = computeTracks(cols, naturales, 580).map(px)
    expect(producto).toBeLessThanOrEqual(240)
    expect(estado).toBe(120)
    expect(desc! + producto! + estado!).toBe(580)
  })

  it('sin ancho de tabla conocido se comporta como si sobrara sitio', () => {
    expect(computeTracks(columnas, { descripcion: 240, fecha: 96 }, 0)).toEqual([
      'minmax(240px, 1fr)',
      '96px',
      '110px',
    ])
  })

  it('una columna más corta que el mínimo se queda en el mínimo, para que quepa el título', () => {
    const [, b] = computeTracks([{ key: 'a' }, { key: 'b' }], { a: 300, b: 40 }, 0)
    expect(b).toBe(`${MIN_WIDTH}px`)
  })

  it('el tope corta el contenido muy largo: el de la columna, o el general', () => {
    const tracks = computeTracks(
      [{ key: 'a', maxWidth: '200px' }, { key: 'b' }, { key: 'c' }],
      { a: 900, b: 800, c: 950 },
      900
    )
    const [conTope, sinTope, flexible] = tracks.map(px)
    expect(conTope).toBeLessThanOrEqual(200)
    expect(sinTope).toBeLessThanOrEqual(DEFAULT_CAP)
    expect(flexible).toBeLessThanOrEqual(DEFAULT_CAP)
    expect(conTope! + sinTope! + flexible!).toBe(900)
  })

  it('en una tabla estrecha el tope es el 40 % del ancho disponible', () => {
    const tracks = computeTracks(
      [{ key: 'a' }, { key: 'b' }, { key: 'c' }],
      { a: 500, b: 480, c: 480 },
      600
    )
    // 600 → tope 240: las tres a su tope no caben, así que ninguna pasa de ahí.
    for (const ancho of tracks.map(px)) expect(ancho).toBeLessThanOrEqual(240)
  })

  it('apretada: todas parten de su mínimo y crecen en proporción a lo que piden', () => {
    const tracks = computeTracks(
      [
        { key: 'desc', maxWidth: '400px' },
        { key: 'producto', maxWidth: '400px' },
        { key: 'estado' },
      ],
      { desc: 200, producto: 300, estado: 100 },
      450
    )
    const anchos = tracks.map(px)
    // Llena el disponible (los restos de redondeo se los queda la flexible).
    expect(Math.abs(anchos.reduce((s, n) => s + n, 0) - 450)).toBeLessThanOrEqual(2)
    // La corta se queda con todo lo suyo: pide poco y lo necesita entero.
    expect(anchos[2]).toBe(100)
    // Las largas se reparten el resto en proporción a lo que les falta.
    expect(anchos[1]).toBeGreaterThan(anchos[0])
    expect(anchos[0]).toBeGreaterThan(MIN_WIDTH)
    expect(anchos[1]).toBeLessThan(300)
    // Y la más ancha es la flexible, para quedarse con los restos.
    expect(tracks[1]).toMatch(/^minmax\(\d+px, 1fr\)$/)
  })

  it('sin sitio para el ancho cómodo de todas, las cortas también bajan al mínimo', () => {
    const tracks = computeTracks(
      [{ key: 'a' }, { key: 'b' }, { key: 'c' }],
      { a: 400, b: 110, c: 110 },
      300
    )
    const anchos = tracks.map(px)
    // Las cortas ya no se llevan sus 110 enteros: parten del mínimo como todas.
    expect(anchos[1]).toBeLessThan(110)
    expect(anchos[1]).toBeGreaterThanOrEqual(MIN_WIDTH)
    expect(Math.abs(anchos.reduce((s, n) => s + n, 0) - 300)).toBeLessThanOrEqual(2)
  })

  it('si ni los mínimos caben, cada una va a su mínimo y la tabla desborda', () => {
    const tracks = computeTracks(
      [{ key: 'a' }, { key: 'b' }, { key: 'c' }],
      { a: 300, b: 300, c: 300 },
      200
    )
    expect(tracks.map(px)).toEqual([MIN_WIDTH, MIN_WIDTH, MIN_WIDTH])
  })

  it('las columnas de ancho fijo se descuentan del disponible', () => {
    // El nombre y dos recuentos fijos de 112 en una caja de 822.
    const tracks = computeTracks(
      [
        { key: 'nombre', flex: 1 },
        { key: 'modelos', width: '112px' },
        { key: 'productos', width: '112px' },
      ],
      { nombre: 134 },
      822
    )
    // Antes el nombre se llevaba de suelo los 822 enteros y la tabla medía 1046.
    expect(px(tracks[0]!)).toBe(134)
    expect(tracks.slice(1)).toEqual(['112px', '112px'])
  })

  it('con sitio de sobra los suelos nunca suman más que el disponible', () => {
    // Medidas con decimales: el redondeo hacia arriba no puede sacar la tabla.
    const tracks = computeTracks(
      [{ key: 'a' }, { key: 'b' }, { key: 'c' }],
      { a: 300.4, b: 300.4, c: 300.4 },
      901
    )
    expect(suma(tracks.map(px))).toBeLessThanOrEqual(901)
  })

  it('con sitio de sobra `flex` no pesa: el nombre no vuelve a llevarse media tabla', () => {
    const tracks = computeTracks([{ key: 'a' }, { key: 'b', flex: 2 }], { a: 300, b: 100 }, 1000)
    expect(tracks).toEqual(['minmax(300px, 300fr)', 'minmax(100px, 100fr)'])
  })

  it('la cabecera manda un suelo: por debajo de su palabra más larga no se baja', () => {
    const [, b] = computeTracks([{ key: 'a' }, { key: 'b' }], { a: 500, b: 60 }, 0, {
      a: 0,
      b: 125,
    })
    // «Confirmación» mide 125 con su padding: la columna sube hasta ahí.
    expect(b).toBe('125px')
  })

  it('las fijas no se miden ni se tocan', () => {
    expect(computeTracks([{ key: 'a', width: '64px' }], { a: 300 }, 1000)).toEqual(['64px'])
  })
})
