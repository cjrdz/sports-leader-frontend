import { useCallback, useEffect, useRef, useState } from 'react'
import { fetchScoreboard } from '../api.js'
import { todayYmd } from '../fecha.js'

const LIVE_INTERVAL = 30_000 // hay partidos en juego
const TODAY_INTERVAL = 120_000 // hoy, pero nada en juego todavía

/**
 * Carga el scoreboard y lo refresca solo:
 * - cada 30 s si hay partidos en vivo
 * - cada 2 min si la fecha es hoy
 * - nunca para otros días
 * Se pausa cuando la pestaña está oculta.
 */
export function useScoreboard({ sport, league, date }) {
  const key = `${sport}/${league}/${date}`

  // Cada resultado se guarda junto con la consulta que lo produjo.
  // Si la consulta actual no coincide, todavía está cargando.
  const [entry, setEntry] = useState({ key: null, data: null, error: null, updatedAt: null })
  const [refreshing, setRefreshing] = useState(false)
  const controllerRef = useRef(null)
  const keyRef = useRef(key)
  keyRef.current = key

  const load = useCallback(
    async ({ silent = false } = {}) => {
      controllerRef.current?.abort()
      const controller = new AbortController()
      controllerRef.current = controller
      const requestKey = `${sport}/${league}/${date}`
      if (silent) setRefreshing(true)

      try {
        const data = await fetchScoreboard({ sport, league, date }, { signal: controller.signal })
        if (keyRef.current !== requestKey) return
        setEntry({ key: requestKey, data, error: null, updatedAt: Date.now() })
      } catch (err) {
        if (err.name === 'AbortError' || keyRef.current !== requestKey) return
        // en un refresco silencioso se conservan los datos anteriores
        setEntry((prev) =>
          silent && prev.key === requestKey
            ? { ...prev, error: err }
            : { key: requestKey, data: null, error: err, updatedAt: null },
        )
      } finally {
        if (keyRef.current === requestKey) setRefreshing(false)
      }
    },
    [sport, league, date],
  )

  // carga inicial y al cambiar liga/fecha
  useEffect(() => {
    load()
    return () => controllerRef.current?.abort()
  }, [load])

  const current = entry.key === key ? entry : null
  const loading = !current
  const data = current?.data ?? null
  const error = current?.error ?? null
  const updatedAt = current?.updatedAt ?? null
  const events = data?.events ?? []
  const hasLive = events.some((e) => e.status?.state === 'in')
  const isToday = date === todayYmd()
  const interval = hasLive ? LIVE_INTERVAL : isToday ? TODAY_INTERVAL : null

  useEffect(() => {
    if (!interval || error?.kind === 'auth') return
    const id = setInterval(() => {
      if (document.visibilityState === 'visible') load({ silent: true })
    }, interval)
    const onVisible = () => {
      if (document.visibilityState === 'visible' && updatedAt && Date.now() - updatedAt > interval) {
        load({ silent: true })
      }
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [interval, load, updatedAt, error?.kind])

  return {
    events,
    data,
    error,
    loading,
    refreshing,
    updatedAt,
    hasLive,
    autoRefreshSeconds: interval ? interval / 1000 : null,
    refresh: () => load({ silent: true }),
  }
}
