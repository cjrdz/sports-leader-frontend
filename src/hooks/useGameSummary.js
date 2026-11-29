import { useCallback, useEffect, useRef, useState } from 'react'
import { fetchGameSummary } from '../api.js'

const LIVE_INTERVAL = 30_000

/** Carga el resumen de un partido y lo refresca cada 30 s mientras está en vivo. */
export function useGameSummary({ sport, league, eventId }) {
  const key = `${sport}/${league}/${eventId}`
  const [entry, setEntry] = useState({ key: null, data: null, error: null })
  const [refreshing, setRefreshing] = useState(false)
  const controllerRef = useRef(null)
  const keyRef = useRef(key)
  keyRef.current = key

  const load = useCallback(
    async ({ silent = false } = {}) => {
      controllerRef.current?.abort()
      const controller = new AbortController()
      controllerRef.current = controller
      const requestKey = `${sport}/${league}/${eventId}`
      if (silent) setRefreshing(true)
      try {
        const data = await fetchGameSummary({ sport, league, eventId }, { signal: controller.signal })
        if (keyRef.current !== requestKey) return
        setEntry({ key: requestKey, data, error: null })
      } catch (err) {
        if (err.name === 'AbortError' || keyRef.current !== requestKey) return
        setEntry((prev) =>
          silent && prev.key === requestKey ? { ...prev, error: err } : { key: requestKey, data: null, error: err },
        )
      } finally {
        if (keyRef.current === requestKey) setRefreshing(false)
      }
    },
    [sport, league, eventId],
  )

  useEffect(() => {
    load()
    return () => controllerRef.current?.abort()
  }, [load])

  const current = entry.key === key ? entry : null
  const data = current?.data ?? null
  const isLive = data?.game?.status?.state === 'in'

  useEffect(() => {
    if (!isLive) return
    const id = setInterval(() => {
      if (document.visibilityState === 'visible') load({ silent: true })
    }, LIVE_INTERVAL)
    return () => clearInterval(id)
  }, [isLive, load])

  return {
    data,
    error: current?.error ?? null,
    loading: !current,
    refreshing,
    isLive,
    refresh: () => load({ silent: true }),
  }
}
