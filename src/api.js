// Siempre se llama a /api en el mismo dominio. La API key la agrega el proxy
// (Vite en desarrollo, la función de Vercel/Cloudflare en producción).

export class ApiError extends Error {
  constructor(message, { status, kind } = {}) {
    super(message)
    this.status = status
    this.kind = kind // 'red' | 'servidor' | 'rate-limit' | 'auth' | 'validacion'
  }
}

async function getJson(path, { signal } = {}) {
  const headers = { Accept: 'application/json' }

  let res
  try {
    res = await fetch(path, { headers, signal })
  } catch (err) {
    if (err.name === 'AbortError') throw err
    throw new ApiError('No se pudo conectar con el servidor.', { kind: 'red' })
  }

  let body = null
  try {
    body = await res.json()
  } catch {
    // respuesta sin JSON (por ejemplo, el proxy de Vite sin servidor detrás)
  }

  if (!res.ok) {
    if (res.status === 429) {
      const wait = res.headers.get('Retry-After')
      throw new ApiError(
        `Demasiadas peticiones. Probá de nuevo${wait ? ` en ${wait} s` : ' en un momento'}.`,
        { status: 429, kind: 'rate-limit' },
      )
    }
    if (res.status === 401) {
      throw new ApiError('API key inválida o faltante. Revisá API_KEY en tu .env o en las variables de entorno del hosting.', { status: 401, kind: 'auth' })
    }
    if (res.status === 400) {
      throw new ApiError('Parámetros inválidos para esta liga o fecha.', { status: 400, kind: 'validacion' })
    }
    if (!body) {
      throw new ApiError('No se pudo conectar con el servidor.', { status: res.status, kind: 'red' })
    }
    throw new ApiError(body.error || `Error ${res.status}`, { status: res.status, kind: 'servidor' })
  }

  return body
}

/** GET /api/scoreboard/:sport/:league?date=YYYYMMDD */
export function fetchScoreboard({ sport, league, date }, opts) {
  const qs = date ? `?date=${encodeURIComponent(date)}` : ''
  return getJson(`/api/scoreboard/${sport}/${league}${qs}`, opts)
}

/** GET /api/game/:sport/:league/:eventId/summary */
export function fetchGameSummary({ sport, league, eventId }, opts) {
  return getJson(`/api/game/${sport}/${league}/${encodeURIComponent(eventId)}/summary`, opts)
}
