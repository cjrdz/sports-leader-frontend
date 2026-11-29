// Zonas de la tabla de posiciones: qué equipos van a la Champions, a la
// Europa League, a la liguilla, al descenso…
//
// El servidor sports-leader-mcp no las manda; las posiciones públicas de ESPN
// sí (`entries[].note`), pero con textos en inglés y colores poco consistentes.
// Aquí se traducen y se agrupan en categorías con colores propios.
// Se atiende desde server/espn-routes.js.

const SLUG = /^[a-z0-9.-]+$/i
const ROUTE = /^\/api\/zones\/([^/]+)\/([^/]+)\/?$/

/** Devuelve { sport, league } si la ruta es /api/zones/:sport/:league. */
export function matchZonesRoute(pathname) {
  const m = pathname.match(ROUTE)
  if (!m) return null
  const sport = decodeURIComponent(m[1])
  const league = decodeURIComponent(m[2])
  return SLUG.test(sport) && SLUG.test(league) ? { sport, league } : null
}

async function fetchEspn(url) {
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(url, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(20_000) })
    if (res.ok) return res.json()
    if (res.status === 404 || res.status === 400) return null
    if (attempt >= 1) throw new Error(`ESPN respondió ${res.status}`)
  }
}

// [patrón del texto de ESPN, categoría (define el color en el CSS), texto en español]
// Se usa el primero que coincida; el orden importa (lo más específico primero).
const RULES = [
  [/relegation play-?off/i, 'relegation-playoff', 'Promoción por la permanencia'],
  [/relegation/i, 'relegation', 'Descenso'],
  [/promotion play-?off/i, 'promotion-playoff', 'Playoff de ascenso'],
  [/promotion/i, 'promotion', 'Ascenso'],
  [/champions league qualifying/i, 'champions-q', 'Previa de Champions League'],
  [/champions league/i, 'champions', 'Champions League'],
  [/europa league qualifying/i, 'europa', 'Previa de Europa League'],
  [/europa league/i, 'europa', 'Europa League'],
  [/conference league/i, 'conference', 'Conference League'],
  [/libertadores qualifying|libertadores - ?(?:first|second|group) stage qualifying/i, 'champions-q', 'Previa de Copa Libertadores'],
  [/libertadores/i, 'champions', 'Copa Libertadores'],
  [/sudamericana/i, 'europa', 'Copa Sudamericana'],
  [/concacaf/i, 'champions', 'Concacaf Champions Cup'],
  [/round of 16/i, 'champions', 'Octavos de final'],
  [/knockout phase playoffs? - seeded/i, 'europa', 'Playoff (cabeza de serie)'],
  [/knockout phase playoffs? - unseeded/i, 'conference', 'Playoff (sin cabeza de serie)'],
  [/knockout|play-?in/i, 'europa', 'Repechaje'],
  [/qualifies for (?:the )?(?:playoffs|liguilla|championship round|final phase)/i, 'champions', 'Clasifica a la fase final'],
  [/championship round/i, 'champions', 'Ronda por el título'],
  [/eliminated/i, 'relegation', 'Eliminado'],
]

function classify(description) {
  for (const [re, category, label] of RULES) if (re.test(description)) return { category, label }
  return { category: 'other', label: description }
}

/** { zones: { [teamId]: { category, label, color } } } */
export async function getZones(sport, league) {
  const data = await fetchEspn(`https://site.api.espn.com/apis/v2/sports/${sport}/${league}/standings`)
  const zones = {}
  for (const g of data?.children ?? [data ?? {}]) {
    for (const e of g.standings?.entries ?? []) {
      const desc = e.note?.description
      if (!desc || !e.team?.id) continue
      // ESPN a veces manda "##B5E7CE": se limpia por si hace falta de respaldo.
      const color = e.note.color ? `#${String(e.note.color).replace(/^#+/, '')}` : null
      zones[e.team.id] = { ...classify(desc), color }
    }
  }
  return { zones }
}
