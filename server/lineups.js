// Alineaciones de un partido de fútbol: formación, titulares, suplentes y lo
// que hizo cada jugador (goles, asistencias, tarjetas, cambios).
//
// El resumen del servidor sports-leader-mcp no trae alineaciones; el resumen
// público de ESPN sí (`rosters`). Se atiende desde server/espn-routes.js.

const SLUG = /^[a-z0-9.-]+$/i
const ID = /^\d+$/
const ROUTE = /^\/api\/lineups\/([^/]+)\/([^/]+)\/([^/]+)\/?$/

/** Devuelve { sport, league, eventId } si la ruta es /api/lineups/:sport/:league/:eventId. */
export function matchLineupsRoute(pathname) {
  const m = pathname.match(ROUTE)
  if (!m) return null
  const [sport, league, eventId] = m.slice(1).map(decodeURIComponent)
  return SLUG.test(sport) && SLUG.test(league) && ID.test(eventId) ? { sport, league, eventId } : null
}

async function fetchEspn(url) {
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(url, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(20_000) })
    if (res.ok) return res.json()
    if (res.status === 404 || res.status === 400) return null
    if (attempt >= 1) throw new Error(`ESPN respondió ${res.status}`)
  }
}

// Lo que hizo el jugador en el partido, con el minuto.
function playerEvents(p) {
  const out = []
  for (const play of p.plays ?? []) {
    const minute = play.clock?.displayValue ?? ''
    if (play.ownGoal) out.push({ type: 'ownGoal', minute })
    else if (play.scoringPlay && !play.didAssist) out.push({ type: play.penaltyKick ? 'penalty' : 'goal', minute })
    if (play.didAssist) out.push({ type: 'assist', minute })
    if (play.yellowCard) out.push({ type: 'yellow', minute })
    if (play.redCard) out.push({ type: 'red', minute })
    if (play.substitution) out.push({ type: p.subbedIn ? 'in' : 'out', minute })
  }
  return out
}

function compactPlayer(p) {
  return {
    id: p.athlete?.id ?? null,
    name: p.athlete?.displayName ?? '',
    shortName: p.athlete?.shortName ?? p.athlete?.displayName ?? '',
    jersey: p.jersey ?? null,
    position: p.position?.abbreviation ?? null,
    formationPlace: p.formationPlace ? Number(p.formationPlace) : null,
    subbedIn: !!p.subbedIn,
    subbedOut: !!p.subbedOut,
    replaced: p.subbedInFor?.athlete?.shortName ?? p.subbedInFor?.athlete?.displayName ?? null,
    events: playerEvents(p),
  }
}

/** { teams: [{ homeAway, team, formation, starters[], subs[] }] } — vacío si no hay alineaciones. */
export async function getLineups(sport, league, eventId) {
  const data = await fetchEspn(`https://site.api.espn.com/apis/site/v2/sports/${sport}/${league}/summary?event=${eventId}`)
  const teams = (data?.rosters ?? [])
    .map((t) => {
      const roster = t.roster ?? []
      return {
        homeAway: t.homeAway ?? '',
        team: { id: t.team?.id ?? null, name: t.team?.displayName ?? '', abbrev: t.team?.abbreviation ?? '' },
        formation: t.formation ?? null,
        starters: roster.filter((p) => p.starter).map(compactPlayer).sort((a, b) => (a.formationPlace ?? 99) - (b.formationPlace ?? 99)),
        subs: roster.filter((p) => !p.starter).map(compactPlayer),
      }
    })
    .filter((t) => t.starters.length)
  return { teams }
}
