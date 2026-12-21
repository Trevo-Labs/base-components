import type { ComputedRef, InjectionKey } from 'vue'

/** Lo que un BaseField cuenta de su etiqueta a los controles que no son nativos. */
export interface FieldLabel {
  /** Id del `<label>`; sin etiqueta, `undefined`. */
  id: string | undefined
  isRequired: boolean
}

export const BASE_FIELD_LABEL: InjectionKey<ComputedRef<FieldLabel>> = Symbol('baseFieldLabel')
