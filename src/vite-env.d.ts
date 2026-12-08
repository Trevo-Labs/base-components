/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Project ID de Microsoft Clarity. Vacío → `useClarity` no carga nada. */
  readonly VITE_CLARITY_ID?: string
}
