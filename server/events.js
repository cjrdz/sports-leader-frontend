// Eventos de automovilismo (F1, NASCAR) y MMA (UFC) con todas sus sesiones.
//
// El scoreboard compacto del servidor sports-leader-mcp aplana cada evento a su
// PRIMERA competencia: en F1 eso es la Práctica 1 (y la marca "Final" aunque la
// carrera no se haya corrido), y en UFC solo la primera pelea preliminar. Por
// eso esta ruta lee el scoreboard público de ESPN (no necesita key) y arma:
//   - racing: `sessions[]` (prácticas, clasificación, sprint, carrera)
//   - mma: `fights[]` (toda la cartelera, de la pelea estelar hacia abajo)
// El estado del evento sale de la carrera / de las peleas, no de la FP1.
//
// Se atiende desde server/espn-routes.js.

const SLUG = /^[a-z0-9.-]+$/i
const DATE = /^\d{8}$/
const SPORTS = new Set(['racing', 'mma'])
const ROUTE = /^\/api\/events\/([^/]+)\/([^/]+)\/?$/
const TOP = 10

/** Devuelve { sport, league } si la ruta es /api/events/:sport/:league de un deporte soportado. */
export function matchEventsRoute(pathname) {
  const m = pathname.match(ROUTE)
  if (!m) return null
  const sport = decodeURIComponent(m[1])
  const league = decodeURIComponent(m[2])
  return SPORTS.has(sport) && SLUG.test(league) ? { sport, league } : null
}

async function fetchEspn(url) {
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(url, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(20_000) })
    if (res.ok) return res.json()
    if (res.status === 404 || res.status === 400) return null
    if (attempt >= 1) throw new Error(`ESPN respondió ${res.status}`)
  }
}

function status(c) {
  const t = c?.status?.type ?? {}
  return { state: t.state ?? '', detail: t.detail ?? t.description ?? '' }
}

const SESSION_NAMES = {
  FP1: 'Práctica 1',
  FP2: 'Práctica 2',
  FP3: 'Práctica 3',
  Qual: 'Clasificación',
  SQ: 'Clasificación sprint',
  SS: 'Clasificación sprint',
  Sprint: 'Sprint',
  Race: 'Carrera',
}

function sessionResults(c) {
  const list = (c.competitors ?? []).map((x, i) => ({
    order: x.order ?? null,
    name: x.athlete?.displayName ?? x.athlete?.fullName ?? x.team?.displayName ?? '',
    team: x.team?.displayName ?? x.vehicle?.manufacturer ?? null,
    winner: !!x.winner,
    index: i,
  }))
  // Antes de empezar no hay `order`: ESPN las manda en orden de grilla.
  list.sort((a, b) => (a.order ?? 999) - (b.order ?? 999) || a.index - b.index)
  return list
    .filter((x) => x.name)
    .slice(0, TOP)
    .map(({ index: _index, ...rest }) => rest)
}

function racingEvent(e) {
  const comps = e.competitions ?? []
  const sessions = comps.map((c, i) => {
    const type = c.type?.abbreviation ?? (comps.length === 1 ? 'Race' : `S${i + 1}`)
    return {
      id: c.id,
      type,
      label: SESSION_NAMES[type] ?? c.type?.text ?? type,
      date: c.date,
      status: status(c),
      results: sessionResults(c),
    }
  })
  const race = sessions.find((s) => s.type === 'Race') ?? sessions[sessions.length - 1]
  const live = sessions.find((s) => s.status.state === 'in')
  const eventStatus = live
    ? { state: 'in', detail: `${live.label} en vivo` }
    : race
      ? race.status
      : status(e.competitions?.[0])

  return {
    id: e.id,
    name: e.name,
    date: race?.date ?? e.date,
    status: eventStatus,
    venue: comps[0]?.venue ? { name: comps[0].venue.fullName, city: comps[0].venue.address?.city } : null,
    sessions,
    competitors: [],
  }
}

function mmaEvent(e) {
  const comps = e.competitions ?? []
  const fights = comps
    .map((c) => ({
      id: c.id,
      weightClass: c.type?.abbreviation ?? c.type?.text ?? '',
      date: c.date,
      status: status(c),
      fighters: (c.competitors ?? [])
        .slice()
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
        .map((x) => ({
          name: x.athlete?.displayName ?? '',
          record: x.records?.[0]?.summary ?? null,
          winner: !!x.winner,
        })),
    }))
    // ESPN las manda de la primera preliminar a la estelar: se invierte.
    .reverse()

  const live = fights.some((f) => f.status.state === 'in')
  const allDone = fights.length && fights.every((f) => f.status.state === 'post')
  const first = comps[0]
  return {
    id: e.id,
    name: e.name,
    date: first?.date ?? e.date,
    status: live ? { state: 'in', detail: 'En vivo' } : allDone ? { state: 'post', detail: 'Final' } : status(first),
    venue: first?.venue ? { name: first.venue.fullName, city: first.venue.address?.city } : null,
    fights,
    competitors: [],
  }
}

/** Respuesta compacta: { events: [...] } con el mismo formato base que el scoreboard del servidor. */
export async function getEvents(sport, league, date) {
  const qs = date && DATE.test(date) ? `?dates=${date}` : ''
  const data = await fetchEspn(`https://site.api.espn.com/apis/site/v2/sports/${sport}/${league}/scoreboard${qs}`)
  const events = (data?.events ?? []).map(sport === 'racing' ? racingEvent : mmaEvent)
  return { events }
}

