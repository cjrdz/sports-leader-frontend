// Líderes de la liga (goleadores, asistencias, puntos por partido…).
//
// El servidor sports-leader-mcp tiene get_league_leaders, pero solo devuelve el
// ID de cada atleta, sin nombre ni equipo. Por eso esta ruta va directo a la API
// pública de ESPN (no necesita key) y devuelve una versión compacta.
//
// Se atiende desde server/espn-routes.js.

const TOP = 10
const SLUG = /^[a-z0-9.-]+$/i

const ROUTE = /^\/api\/leaders\/([^/]+)\/([^/]+)\/?$/

/** Devuelve { sport, league } si la ruta es /api/leaders/:sport/:league. */
export function matchLeadersRoute(pathname) {
  const m = pathname.match(ROUTE)
  if (!m) return null
  const sport = decodeURIComponent(m[1])
  const league = decodeURIComponent(m[2])
  return SLUG.test(sport) && SLUG.test(league) ? { sport, league } : null
}

function espnUrl(sport, league) {
  // El fútbol no tiene /leaders; sus goleadores y asistidores están en /statistics.
  return sport === 'soccer'
    ? `https://site.api.espn.com/apis/site/v2/sports/soccer/${league}/statistics`
    : `https://site.web.api.espn.com/apis/site/v3/sports/${sport}/${league}/leaders?limit=${TOP}`
}

async function fetchEspn(url) {
  // ESPN a veces responde 500/504 de forma pasajera: se reintenta una vez.
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(url, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(20_000) })
    if (res.ok) return res.json()
    if (res.status === 404 || res.status === 400) return null
    if (attempt >= 1) throw new Error(`ESPN respondió ${res.status}`)
  }
}

function compactLeader(l, i) {
  const a = l.athlete ?? {}
  const team = l.team ?? a.team ?? null
  return {
    rank: i + 1,
    athlete: {
      id: a.id ?? null,
      name: a.displayName ?? a.fullName ?? '',
      shortName: a.shortName ?? null,
      headshot: a.headshot?.href ?? null,
    },
    team: team ? { id: team.id ?? null, abbrev: team.abbreviation ?? null, name: team.displayName ?? team.name ?? null } : null,
    value: typeof l.value === 'number' ? l.value : null,
    displayValue: l.displayValue ?? null,
  }
}

function compactCategory(c) {
  const leaders = (c.leaders ?? []).slice(0, TOP).map(compactLeader).filter((l) => l.athlete.name)
  return {
    name: c.name,
    displayName: c.displayName ?? c.name,
    abbrev: c.abbreviation ?? null,
    leaders,
  }
}

/** Arma la respuesta compacta: { season, categories: [{ name, displayName, abbrev, leaders[] }] }. */
export async function getLeaders(sport, league) {
  const data = await fetchEspn(espnUrl(sport, league))
  const raw = sport === 'soccer' ? data?.stats : data?.leaders?.categories
  const categories = (raw ?? [])
    .map(compactCategory)
    // Se descartan las categorías vacías o donde el líder tiene 0 (golf trae varias así).
    .filter((c) => c.leaders.length && c.leaders[0].value !== 0)

  return {
    season: data?.season?.displayName ?? data?.requestedSeason?.displayName ?? null,
    categories,
  }
}

