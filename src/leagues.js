// Ligas verificadas del servidor (src/catalog.ts), agrupadas por deporte.
// `individual: true` = deportes donde compiten atletas, no equipos.
export const SPORTS = [
  {
    id: 'soccer',
    label: 'Fútbol',
    leagues: [
      { league: 'eng.1', name: 'Premier League', short: 'EPL' },
      { league: 'esp.1', name: 'La Liga', short: 'LaLiga' },
      { league: 'ita.1', name: 'Serie A', short: 'Serie A' },
      { league: 'ger.1', name: 'Bundesliga', short: 'Bundesliga' },
      { league: 'fra.1', name: 'Ligue 1', short: 'Ligue 1' },
      { league: 'uefa.champions', name: 'Champions League', short: 'UCL' },
      { league: 'usa.1', name: 'MLS', short: 'MLS' },
      { league: 'fifa.world', name: 'Copa del Mundo', short: 'Mundial' },
    ],
  },
  {
    id: 'basketball',
    label: 'Baloncesto',
    leagues: [
      { league: 'nba', name: 'NBA', short: 'NBA' },
      { league: 'wnba', name: 'WNBA', short: 'WNBA' },
      { league: 'mens-college-basketball', name: 'NCAA Masculino', short: 'NCAAM' },
      { league: 'womens-college-basketball', name: 'NCAA Femenino', short: 'NCAAW' },
    ],
  },
  {
    id: 'football',
    label: 'Fútbol americano',
    leagues: [
      { league: 'nfl', name: 'NFL', short: 'NFL' },
      { league: 'college-football', name: 'NCAA (FBS)', short: 'NCAAF' },
      { league: 'cfl', name: 'CFL', short: 'CFL' },
      { league: 'ufl', name: 'UFL', short: 'UFL' },
    ],
  },
  {
    id: 'baseball',
    label: 'Béisbol',
    leagues: [
      { league: 'mlb', name: 'MLB', short: 'MLB' },
      { league: 'college-baseball', name: 'NCAA Béisbol', short: 'NCAA BSB' },
      { league: 'college-softball', name: 'NCAA Softbol', short: 'NCAA SB' },
    ],
  },
  {
    id: 'hockey',
    label: 'Hockey',
    leagues: [
      { league: 'nhl', name: 'NHL', short: 'NHL' },
      { league: 'mens-college-hockey', name: 'NCAA Hockey', short: 'NCAA HKY' },
    ],
  },
  {
    id: 'mma',
    label: 'MMA',
    leagues: [{ league: 'ufc', name: 'UFC', short: 'UFC', individual: true }],
  },
  {
    id: 'tennis',
    label: 'Tenis',
    leagues: [
      { league: 'atp', name: 'ATP', short: 'ATP', individual: true },
      { league: 'wta', name: 'WTA', short: 'WTA', individual: true },
    ],
  },
  {
    id: 'golf',
    label: 'Golf',
    leagues: [
      { league: 'pga', name: 'PGA Tour', short: 'PGA', individual: true },
      { league: 'lpga', name: 'LPGA Tour', short: 'LPGA', individual: true },
    ],
  },
  {
    id: 'racing',
    label: 'Automovilismo',
    leagues: [
      { league: 'f1', name: 'Fórmula 1', short: 'F1', individual: true },
      { league: 'nascar-premier', name: 'NASCAR Cup', short: 'NASCAR', individual: true },
    ],
  },
  {
    id: 'lacrosse',
    label: 'Lacrosse',
    leagues: [{ league: 'pll', name: 'Premier Lacrosse League', short: 'PLL' }],
  },
  {
    id: 'australian-football',
    label: 'Fútbol australiano',
    leagues: [{ league: 'afl', name: 'AFL', short: 'AFL' }],
  },
]

export const ALL_LEAGUES = SPORTS.flatMap((s) =>
  s.leagues.map((l) => ({ ...l, sport: s.id, sportLabel: s.label })),
)

export function findLeague(sport, league) {
  return ALL_LEAGUES.find((l) => l.sport === sport && l.league === league)
}

export const DEFAULT_LEAGUE = findLeague('soccer', 'eng.1')

// Logos del CDN de ESPN. La respuesta compacta del servidor no trae imágenes,
// así que se arma la URL; si falla, se muestran las iniciales.
const LOGO_BY_ABBREV = new Set(['nba', 'wnba', 'nfl', 'mlb', 'nhl'])
const NCAA = new Set([
  'mens-college-basketball',
  'womens-college-basketball',
  'college-football',
  'college-baseball',
  'college-softball',
  'mens-college-hockey',
])

export function teamLogoUrl(sport, league, team) {
  if (!team) return null
  if (LOGO_BY_ABBREV.has(league) && team.abbrev) {
    return `https://a.espncdn.com/i/teamlogos/${league}/500/${team.abbrev.toLowerCase()}.png`
  }
  if (NCAA.has(league) && team.id) return `https://a.espncdn.com/i/teamlogos/ncaa/500/${team.id}.png`
  if (sport === 'soccer' && team.id) return `https://a.espncdn.com/i/teamlogos/soccer/500/${team.id}.png`
  return null
}
