import { useEffect, useRef, useState } from 'react'
import { fetchLineups } from '../api.js'

/**
 * Carga las alineaciones (solo fútbol). Se vuelve a pedir cuando cambia
 * `refreshKey` (cada vez que se refresca el resumen del partido), para que
 * los cambios y las tarjetas aparezcan en vivo.
 */
export function useLineups({ sport, league, eventId, refreshKey }) {
  const [state, setState] = useState({ key: null, data: null })
  const key = `${sport}/${league}/${eventId}`
  const controllerRef = useRef(null)

  useEffect(() => {
    if (sport !== 'soccer') return
    controllerRef.current?.abort()
    const controller = new AbortController()
    controllerRef.current = controller
    fetchLineups({ sport, league, eventId }, { signal: controller.signal })
      .then((data) => setState({ key, data }))
      .catch(() => {
        // Sin alineaciones no pasa nada: simplemente no aparece la pestaña.
      })
    return () => controller.abort()
  }, [sport, league, eventId, key, refreshKey])

  return state.key === key ? state.data : null
}
