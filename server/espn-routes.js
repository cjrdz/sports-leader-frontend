// Rutas de /api que NO van al servidor sports-leader-mcp sino a la API pública
// de ESPN, porque la respuesta del servidor no alcanza para mostrarlas bien:
//   /api/leaders/:sport/:league        líderes con nombre y equipo (server/leaders.js)
//   /api/events/racing|mma/:league     F1/NASCAR con sesiones, UFC con cartelera (server/events.js)
//   /api/standings/racing/:league      campeonato de pilotos con nombres (server/racing-standings.js)
//   /api/lineups/:sport/:league/:id    alineaciones de un partido (server/lineups.js)
//   /api/zones/:sport/:league          zonas de la tabla: Champions, descenso… (server/zones.js)
//
// La usan el proxy de producción (server/proxy.js) y Vite en desarrollo
// (vite.config.js), así que se comportan igual en los dos lados.
import { getEvents, matchEventsRoute } from './events.js'
import { getLeaders, matchLeadersRoute } from './leaders.js'
import { getLineups, matchLineupsRoute } from './lineups.js'
import { getRacingStandings, matchRacingStandingsRoute } from './racing-standings.js'
import { getZones, matchZonesRoute } from './zones.js'

const ROUTES = [
  { match: matchLeadersRoute, load: (r) => getLeaders(r.sport, r.league), maxAge: 300 },
  { match: matchEventsRoute, load: (r, params) => getEvents(r.sport, r.league, params.get('date')), maxAge: 30 },
  { match: matchRacingStandingsRoute, load: (r) => getRacingStandings(r.league), maxAge: 300 },
  { match: matchLineupsRoute, load: (r) => getLineups(r.sport, r.league, r.eventId), maxAge: 30 },
  { match: matchZonesRoute, load: (r) => getZones(r.sport, r.league), maxAge: 600 },
]

/**
 * Si la ruta es una de las de ESPN, devuelve { status, body, maxAge };
 * si no, null (y la petición sigue al servidor).
 */
export async function handleEspnRoute(pathname, searchParams) {
  for (const route of ROUTES) {
    const params = route.match(pathname)
    if (!params) continue
    try {
      return { status: 200, body: await route.load(params, searchParams), maxAge: route.maxAge }
    } catch (err) {
      return { status: 502, body: { error: `No se pudieron cargar los datos de ESPN: ${err.message}` }, maxAge: 0 }
    }
  }
  return null
}
