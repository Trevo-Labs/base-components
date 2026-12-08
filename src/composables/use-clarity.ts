import { readonly, ref, toValue, watch, type MaybeRefOrGetter } from 'vue'

/**
 * Microsoft Clarity, cargado solo con permiso.
 *
 * - Sin ID (vacío o mal formado) no hace nada: así las plantillas y los entornos de prueba
 *   no mandan sesiones a ningún proyecto.
 * - El script no se pide hasta que `consent` sea `true` (el usuario aceptó las cookies
 *   analíticas). Si luego lo retira, Clarity deja de usar cookies (`consentv2` denegado).
 *
 * El ID sale de `VITE_CLARITY_ID` (Build Variable en Coolify) salvo que se pase otro.
 */

declare global {
  interface Window {
    clarity?: ((...args: unknown[]) => void) & { q?: unknown[][] }
  }
}

export interface UseClarityOptions {
  /** ¿Aceptó el usuario las cookies analíticas? Ref, getter o valor fijo. */
  consent: MaybeRefOrGetter<boolean>
  /** Project ID de Clarity. Por defecto, `import.meta.env.VITE_CLARITY_ID`. */
  projectId?: string
}

const CLARITY_TAG_URL = 'https://www.clarity.ms/tag/'
// Los Project ID de Clarity son alfanuméricos (p. ej. `x3sctwptrb`). Cualquier otra cosa no
// se mete en la URL del script.
const PROJECT_ID_PATTERN = /^[a-z0-9]+$/i

// Estado de módulo: el script se carga una sola vez por página aunque se llame varias veces.
const isLoaded = ref(false)

function normalizeProjectId(projectId: string | undefined): string | null {
  const id = (projectId ?? '').trim()
  return PROJECT_ID_PATTERN.test(id) ? id : null
}

function loadClarity(projectId: string) {
  if (isLoaded.value || window.clarity) {
    isLoaded.value = true
    return
  }

  // Cola mínima del snippet oficial: lo que se llame antes de que llegue el script se guarda.
  const clarity = ((...args: unknown[]) => {
    ;(clarity.q = clarity.q ?? []).push(args)
  }) as NonNullable<Window['clarity']>
  window.clarity = clarity

  const script = document.createElement('script')
  script.async = true
  script.src = `${CLARITY_TAG_URL}${projectId}`
  document.head.appendChild(script)
  isLoaded.value = true
}

function sendConsent(isGranted: boolean) {
  const value = isGranted ? 'granted' : 'denied'
  window.clarity?.('consentv2', { ad_Storage: 'denied', analytics_Storage: value })
}

export function useClarity(options: UseClarityOptions) {
  const projectId = normalizeProjectId(options.projectId ?? import.meta.env.VITE_CLARITY_ID)

  if (projectId && typeof window !== 'undefined') {
    watch(
      () => toValue(options.consent),
      (hasConsent) => {
        if (hasConsent) loadClarity(projectId)
        // Sin script cargado no hay nada que avisar: no se crea `window.clarity` sin permiso.
        if (isLoaded.value) sendConsent(hasConsent)
      },
      { immediate: true }
    )
  }

  return {
    /** `true` cuando el script de Clarity ya se ha pedido. */
    isLoaded: readonly(isLoaded),
    /** `true` si hay un Project ID válido; si no, el composable no hace nada. */
    isEnabled: projectId !== null,
  }
}
