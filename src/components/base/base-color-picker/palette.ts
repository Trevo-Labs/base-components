export interface ColorOption {
  /** `#rrggbb` en minúsculas: es lo que se emite. */
  hex: string
  name: string
}

/** Ocho colores que se distinguen entre sí y aguantan texto blanco encima. */
export const DEFAULT_PALETTE: ColorOption[] = [
  { hex: '#1e3a8a', name: 'Azul marino' },
  { hex: '#b91c1c', name: 'Rojo' },
  { hex: '#15803d', name: 'Verde' },
  { hex: '#a16207', name: 'Mostaza' },
  { hex: '#6d28d9', name: 'Violeta' },
  { hex: '#0e7490', name: 'Turquesa' },
  { hex: '#be185d', name: 'Frambuesa' },
  { hex: '#3f3f46', name: 'Gris' },
]
