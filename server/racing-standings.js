// Campeonatos de automovilismo (F1: pilotos y constructores; NASCAR: pilotos).
//
// El servidor sports-leader-mcp devuelve estas tablas, pero las de pilotos con
// el nombre vacío (solo trae equipos). Esta ruta lee las posiciones públicas de
// ESPN (no necesita key) y responde con el mismo formato que el servidor:
// { season, standings: [{ conference, entries: [{ team, athlete?, stats }] }] }

const SLUG = /^[a-z0-9.-]+$/i
const ROUTE = /^\/api\/standings\/racing\/([^/]+)\/?$/

/** Devuelve { league } si la ruta es /api/standings/racing/:league. */
export function matchRacingStandingsRoute(pathname) {
  const m = pathname.match(ROUTE)
  if (!m) return null
  const league = decodeURIComponent(m[1])
  return SLUG.test(league) ? { league } : null
}

async function fetchEspn(url) {
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(url, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(20_000) })
    if (res.ok) return res.json()
    if (res.status === 404 || res.status === 400) return null
    if (attempt >= 1) throw new Error(`ESPN respondió ${res.status}`)
  }
}

function stat(entry, name) {
  const s = (entry.stats ?? []).find((x) => x.name === name)
  return s?.displayValue?.trim() || s?.value?.toString() || ''
}

function compactEntry(entry, leaderPts) {
  const a = entry.athlete
  const t = entry.team
  const pts = Number(stat(entry, 'championshipPts') || stat(entry, 'points')) || 0
  return {
    // `team` lleva el nombre a mostrar (piloto o escudería) para que la tabla
    // funcione igual que con el servidor; `athlete` marca que es un piloto.
    team: a
      ? { id: '', abbrev: '', name: a.displayName, displayName: a.displayName }
      : { id: t?.id ?? '', abbrev: t?.abbreviation ?? '', name: t?.displayName ?? '', displayName: t?.displayName ?? '' },
    athlete: a ? { id: a.id, name: a.displayName, flag: a.flag?.href ?? null, country: a.flag?.alt ?? null } : null,
    stats: {
      rank: stat(entry, 'rank'),
      points: String(pts),
      gap: pts === leaderPts ? '-' : `-${leaderPts - pts}`,
    },
  }
}

const GROUP_NAMES = { 'Driver Standings': 'Pilotos', 'Constructor Standings': 'Constructores', Standings: 'Pilotos' }

export async function getRacingStandings(league) {
  const data = await fetchEspn(`https://site.api.espn.com/apis/v2/sports/racing/${league}/standings`)
  const groups = data?.children ?? []
  const standings = groups.map((g) => {
    const entries = g.standings?.entries ?? []
    const leaderPts = Math.max(0, ...entries.map((e) => Number(stat(e, 'championshipPts') || stat(e, 'points')) || 0))
    return {
      conference: GROUP_NAMES[g.name] ?? g.name,
      entries: entries.map((e) => compactEntry(e, leaderPts)).filter((e) => e.team.name),
    }
  })
  const season = data?.seasons?.[0]?.year ?? groups[0]?.standings?.season?.year ?? null
  return { season: season ? { displayName: `Temporada ${season}` } : null, standings }
}
