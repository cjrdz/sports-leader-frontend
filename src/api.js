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
    const msg = typeof body.error === 'string' ? body.error : body.error?.message || `Error ${res.status}`
    throw new ApiError(msg, { status: res.status, kind: 'servidor' })
  }

  return body
}

// Automovilismo y MMA no usan el scoreboard del servidor: este solo trae la
// primera sesión de cada evento (la Práctica 1 en F1, la primera preliminar en
// UFC). /api/events lo atiende el propio proxy con todas las sesiones/peleas.
const FULL_EVENT_SPORTS = new Set(['racing', 'mma'])

/** GET /api/scoreboard/:sport/:league?date=YYYYMMDD (o /api/events/... para racing y mma) */
export function fetchScoreboard({ sport, league, date }, opts) {
  const qs = date ? `?date=${encodeURIComponent(date)}` : ''
  const base = FULL_EVENT_SPORTS.has(sport) ? 'events' : 'scoreboard'
  return getJson(`/api/${base}/${sport}/${league}${qs}`, opts)
}

/** GET /api/game/:sport/:league/:eventId/summary */
export function fetchGameSummary({ sport, league, eventId }, opts) {
  return getJson(`/api/game/${sport}/${league}/${encodeURIComponent(eventId)}/summary`, opts)
}

/** GET /api/standings/:sport/:league (servidor sports-leader-mcp) */
export function fetchStandings({ sport, league }, opts) {
  return getJson(`/api/standings/${sport}/${league}`, opts)
}

/** GET /api/leaders/:sport/:league (lo atiende el propio proxy, ver server/leaders.js) */
export function fetchLeaders({ sport, league }, opts) {
  return getJson(`/api/leaders/${sport}/${league}`, opts)
}

/** GET /api/lineups/:sport/:league/:eventId (ESPN, ver server/lineups.js) */
export function fetchLineups({ sport, league, eventId }, opts) {
  return getJson(`/api/lineups/${sport}/${league}/${encodeURIComponent(eventId)}`, opts)
}

/** GET /api/zones/:sport/:league (ESPN, ver server/zones.js) */
export function fetchZones({ sport, league }, opts) {
  return getJson(`/api/zones/${sport}/${league}`, opts)
}
