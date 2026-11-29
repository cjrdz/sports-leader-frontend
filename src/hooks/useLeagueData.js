import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Carga datos de una liga (posiciones o líderes) con `fetcher({ sport, league })`.
 * `kind` identifica el tipo de dato para la caché ("standings", "leaders").
 * No se refresca solo: estos datos cambian poco. Guarda en memoria lo ya
 * cargado para que cambiar de pestaña o de liga y volver sea instantáneo.
 */
const cache = new Map()

export function useLeagueData(kind, fetcher, { sport, league, enabled = true }) {
  const key = `${kind}:${sport}/${league}`
  const [entry, setEntry] = useState(() => cache.get(key) ?? { key: null, data: null, error: null })
  const [refreshing, setRefreshing] = useState(false)
  const controllerRef = useRef(null)
  const keyRef = useRef(key)
  keyRef.current = key

  const load = useCallback(
    async ({ silent = false } = {}) => {
      controllerRef.current?.abort()
      const controller = new AbortController()
      controllerRef.current = controller
      if (silent) setRefreshing(true)
      try {
        const data = await fetcher({ sport, league }, { signal: controller.signal })
        const next = { key, data, error: null }
        cache.set(key, next)
        if (keyRef.current === key) setEntry(next)
      } catch (err) {
        if (err.name === 'AbortError' || keyRef.current !== key) return
        setEntry((prev) => (prev.key === key && prev.data ? { ...prev, error: err } : { key, data: null, error: err }))
      } finally {
        if (keyRef.current === key) setRefreshing(false)
      }
    },
    [fetcher, sport, league, key],
  )

  useEffect(() => {
    if (!enabled) return
    const cached = cache.get(key)
    if (cached) setEntry(cached)
    else load()
    return () => controllerRef.current?.abort()
  }, [enabled, key, load])

  const current = entry.key === key ? entry : null
  return {
    data: current?.data ?? null,
    error: current?.error ?? null,
    loading: enabled && !current,
    refreshing,
    refresh: () => load({ silent: true }),
  }
}
