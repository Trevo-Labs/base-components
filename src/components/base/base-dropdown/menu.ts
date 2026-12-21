import type { InjectionKey } from 'vue'

/** Cómo cierra el menú cada una de sus acciones. Lo da `BaseDropdown`. */
export const CLOSE_MENU: InjectionKey<() => void> = Symbol('close-menu')
