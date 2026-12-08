import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { nextTick, ref } from 'vue'

// El composable guarda estado de módulo (el script se carga una vez por página): cada test
// importa una copia limpia.
async function importUseClarity() {
  vi.resetModules()
  return (await import('./use-clarity')).useClarity
}

function clarityScripts() {
  return document.head.querySelectorAll<HTMLScriptElement>('script[src^="https://www.clarity.ms/"]')
}

describe('useClarity', () => {
  beforeEach(() => {
    clarityScripts().forEach((script) => script.remove())
    delete window.clarity
  })
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('sin consentimiento no carga nada', async () => {
    const useClarity = await importUseClarity()
    const { isLoaded, isEnabled } = useClarity({ projectId: 'abc123', consent: false })

    expect(isEnabled).toBe(true)
    expect(isLoaded.value).toBe(false)
    expect(clarityScripts()).toHaveLength(0)
    expect(window.clarity).toBeUndefined()
  })

  it('con el ID vacío no carga nada aunque haya consentimiento', async () => {
    vi.stubEnv('VITE_CLARITY_ID', '')
    const useClarity = await importUseClarity()
    const { isLoaded, isEnabled } = useClarity({ consent: true })

    expect(isEnabled).toBe(false)
    expect(isLoaded.value).toBe(false)
    expect(clarityScripts()).toHaveLength(0)
    expect(window.clarity).toBeUndefined()
  })

  it('un ID mal formado no se mete en la URL del script', async () => {
    const useClarity = await importUseClarity()
    const { isEnabled } = useClarity({ projectId: 'x"><script>', consent: true })

    expect(isEnabled).toBe(false)
    expect(clarityScripts()).toHaveLength(0)
  })

  it('con consentimiento carga el script del proyecto y concede las analíticas', async () => {
    const useClarity = await importUseClarity()
    const { isLoaded } = useClarity({ projectId: ' abc123 ', consent: true })

    const scripts = clarityScripts()
    expect(isLoaded.value).toBe(true)
    expect(scripts).toHaveLength(1)
    expect(scripts[0].src).toBe('https://www.clarity.ms/tag/abc123')
    expect(scripts[0].async).toBe(true)
    expect(window.clarity?.q).toContainEqual([
      'consentv2',
      { ad_Storage: 'denied', analytics_Storage: 'granted' },
    ])
  })

  it('lee el ID de VITE_CLARITY_ID si no se pasa otro', async () => {
    vi.stubEnv('VITE_CLARITY_ID', 'fromenv1')
    const useClarity = await importUseClarity()
    useClarity({ consent: true })

    expect(clarityScripts()[0].src).toBe('https://www.clarity.ms/tag/fromenv1')
  })

  it('carga al aceptar las cookies y avisa a Clarity si luego se retiran', async () => {
    const useClarity = await importUseClarity()
    const hasConsent = ref(false)
    useClarity({ projectId: 'abc123', consent: hasConsent })
    expect(clarityScripts()).toHaveLength(0)

    hasConsent.value = true
    await nextTick()
    expect(clarityScripts()).toHaveLength(1)

    hasConsent.value = false
    await nextTick()
    expect(window.clarity?.q?.at(-1)).toEqual([
      'consentv2',
      { ad_Storage: 'denied', analytics_Storage: 'denied' },
    ])
  })

  it('el script se pide una sola vez aunque se use en varios sitios', async () => {
    const useClarity = await importUseClarity()
    useClarity({ projectId: 'abc123', consent: true })
    useClarity({ projectId: 'abc123', consent: () => true })

    expect(clarityScripts()).toHaveLength(1)
  })
})
