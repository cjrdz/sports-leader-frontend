// Ligas verificadas contra el servidor y ESPN, agrupadas por deporte.
// `individual: true` = deportes donde compiten atletas, no equipos.
// `standings: false` / `leaders: false` = ESPN no trae tabla de posiciones o
// líderes para esa liga (verificado contra la API), así que no se ofrece la pestaña.
// Cómo se llaman los eventos de cada deporte (pestaña, filtros, mensajes).
const MATCHES = { tab: 'Partidos', many: 'partidos', feminine: false }
const CARRERAS = { tab: 'Carreras', many: 'carreras', feminine: true }
const EVENTOS = { tab: 'Eventos', many: 'eventos', feminine: false }
const TORNEOS = { tab: 'Torneos', many: 'torneos', feminine: false }

// Logos de ligas del CDN de ESPN: versión normal y versión para fondo oscuro.
// Las ligas sin logo en ESPN (CFL, ATP, WTA, NASCAR) muestran el emoji del deporte.
const soccerLogo = (id, { dark = true } = {}) => ({
  light: `https://a.espncdn.com/i/leaguelogos/soccer/500/${id}.png`,
  dark: dark ? `https://a.espncdn.com/i/leaguelogos/soccer/500-dark/${id}.png` : null,
})
const leagueLogo = (slug, { dark = true } = {}) => ({
  light: `https://a.espncdn.com/i/teamlogos/leagues/500/${slug}.png`,
  dark: dark ? `https://a.espncdn.com/i/teamlogos/leagues/500-dark/${slug}.png` : null,
})
const NCAA_LOGO = { light: 'https://a.espncdn.com/i/espn/misc_logos/500/ncaa.png', dark: null }

// Países (o confederaciones) del fútbol, en el orden en que se muestran.
// Las banderas son del CDN de ESPN porque los emojis de banderas no se ven en Windows.
const flag = (code) => `https://a.espncdn.com/i/teamlogos/countries/500/${code}.png`
const SOCCER_COUNTRIES = [
  { id: 'eng', name: 'Inglaterra', flag: flag('eng') },
  { id: 'esp', name: 'España', flag: flag('esp') },
  { id: 'ita', name: 'Italia', flag: flag('ita') },
  { id: 'ger', name: 'Alemania', flag: flag('ger') },
  { id: 'fra', name: 'Francia', flag: flag('fra') },
  { id: 'uefa', name: 'Europa (UEFA)', emoji: '🌍' },
  { id: 'ned', name: 'Países Bajos', flag: flag('ned') },
  { id: 'por', name: 'Portugal', flag: flag('por') },
  { id: 'sco', name: 'Escocia', flag: flag('sco') },
  { id: 'tur', name: 'Turquía', flag: flag('tur') },
  { id: 'bel', name: 'Bélgica', flag: flag('bel') },
  { id: 'usa', name: 'Estados Unidos', flag: flag('usa') },
  { id: 'mex', name: 'México', flag: flag('mex') },
  { id: 'concacaf', name: 'Concacaf', emoji: '🌎' },
  { id: 'slv', name: 'El Salvador', flag: flag('slv') },
  { id: 'crc', name: 'Costa Rica', flag: flag('crc') },
  { id: 'hon', name: 'Honduras', flag: flag('hon') },
  { id: 'gua', name: 'Guatemala', flag: flag('gua') },
  { id: 'bra', name: 'Brasil', flag: flag('bra') },
  { id: 'arg', name: 'Argentina', flag: flag('arg') },
  { id: 'col', name: 'Colombia', flag: flag('col') },
  { id: 'chi', name: 'Chile', flag: flag('chi') },
  { id: 'conmebol', name: 'Sudamérica (Conmebol)', emoji: '🌎' },
  { id: 'ksa', name: 'Arabia Saudita', flag: flag('ksa') },
]

export const SPORTS = [
  {
    id: 'soccer',
    emoji: '⚽',
    events: MATCHES,
    label: 'Fútbol',
    // Con `countries`, el selector muestra primero el país y después sus ligas.
    countries: SOCCER_COUNTRIES,
    leagues: [
      // Europa: las 5 grandes y otras ligas
      { league: 'eng.1', country: 'eng', name: 'Premier League', short: 'EPL', logo: soccerLogo(23) },
      { league: 'esp.1', country: 'esp', name: 'La Liga', short: 'LaLiga', logo: soccerLogo(15) },
      { league: 'ita.1', country: 'ita', name: 'Serie A', short: 'Serie A', logo: soccerLogo(12) },
      { league: 'ger.1', country: 'ger', name: 'Bundesliga', short: 'Bundesliga', logo: soccerLogo(10) },
      { league: 'fra.1', country: 'fra', name: 'Ligue 1', short: 'Ligue 1', logo: soccerLogo(9) },
      { league: 'ned.1', country: 'ned', name: 'Eredivisie', short: 'Eredivisie', logo: soccerLogo(11) },
      { league: 'por.1', country: 'por', name: 'Liga Portugal', short: 'Portugal', logo: soccerLogo(14) },
      { league: 'eng.2', country: 'eng', name: 'Championship', short: 'EFL', logo: soccerLogo(24) },
      { league: 'sco.1', country: 'sco', name: 'Premiership escocesa', short: 'SPFL', logo: soccerLogo(45) },
      { league: 'tur.1', country: 'tur', name: 'Süper Lig', short: 'Süper Lig', logo: soccerLogo(18) },
      { league: 'bel.1', country: 'bel', name: 'Pro League Bélgica', short: 'Bélgica', logo: soccerLogo(6) },
      // Copas europeas
      { league: 'uefa.champions', country: 'uefa', name: 'Champions League', short: 'UCL', logo: soccerLogo(2) },
      { league: 'uefa.europa', country: 'uefa', name: 'Europa League', short: 'UEL', logo: soccerLogo(2310) },
      { league: 'uefa.europa.conf', country: 'uefa', name: 'Conference League', short: 'UECL', logo: soccerLogo(20296) },
      { league: 'eng.fa', country: 'eng', name: 'FA Cup', short: 'FA Cup', logo: soccerLogo(40), standings: false },
      // América
      { league: 'usa.1', country: 'usa', name: 'MLS', short: 'MLS', logo: soccerLogo(19) },
      { league: 'mex.1', country: 'mex', name: 'Liga MX', short: 'Liga MX', logo: soccerLogo(22) },
      { league: 'bra.1', country: 'bra', name: 'Brasileirão', short: 'Brasil', logo: soccerLogo(85) },
      { league: 'arg.1', country: 'arg', name: 'Liga Argentina', short: 'Argentina', logo: soccerLogo(1) },
      { league: 'col.1', country: 'col', name: 'Liga Colombia', short: 'Colombia', logo: soccerLogo(1543) },
      { league: 'chi.1', country: 'chi', name: 'Liga Chile', short: 'Chile', logo: soccerLogo(86) },
      { league: 'conmebol.libertadores', country: 'conmebol', name: 'Copa Libertadores', short: 'Libertadores', logo: soccerLogo(58) },
      { league: 'conmebol.sudamericana', country: 'conmebol', name: 'Copa Sudamericana', short: 'Sudamericana', logo: soccerLogo(1208) },
      { league: 'concacaf.champions', country: 'concacaf', name: 'Concacaf Champions Cup', short: 'Concacaf', logo: soccerLogo(2298), standings: false },
      // Centroamérica (ESPN no publica goleadores de estas ligas)
      { league: 'slv.1', country: 'slv', name: 'Liga El Salvador', short: 'El Salvador', logo: soccerLogo(2244), leaders: false },
      { league: 'crc.1', country: 'crc', name: 'Liga Costa Rica', short: 'Costa Rica', logo: soccerLogo(2245), leaders: false },
      { league: 'hon.1', country: 'hon', name: 'Liga Honduras', short: 'Honduras', logo: soccerLogo(2247), leaders: false },
      { league: 'gua.1', country: 'gua', name: 'Liga Guatemala', short: 'Guatemala', logo: soccerLogo(2248), leaders: false },
      // Otras
      { league: 'ksa.1', country: 'ksa', name: 'Saudi Pro League', short: 'Arabia', logo: soccerLogo(2488) },
      { league: 'usa.nwsl', country: 'usa', name: 'NWSL (femenil)', short: 'NWSL', logo: soccerLogo(2323) },
      { league: 'eng.w.1', country: 'eng', name: 'WSL (femenil)', short: 'WSL', logo: soccerLogo(2314) },
      // Más ligas y copas de cada país (en el selector aparecen después de la principal).
      // Las copas cuyo slug de ESPN lleva "_" (Carabao Cup, Coppa Italia, DFB-Pokal,
      // Coupe de France, Copa do Brasil, Copa del Rey) no están: el servidor las rechaza.
      { league: 'eng.3', country: 'eng', name: 'League One', short: 'L1', logo: soccerLogo(25) },
      { league: 'eng.4', country: 'eng', name: 'League Two', short: 'L2', logo: soccerLogo(26) },
      { league: 'eng.5', country: 'eng', name: 'National League', short: 'NL' },
      { league: 'esp.2', country: 'esp', name: 'LaLiga 2', short: 'LaLiga 2', logo: soccerLogo(107) },
      { league: 'esp.w.1', country: 'esp', name: 'Liga F (femenil)', short: 'Liga F' },
      { league: 'ita.2', country: 'ita', name: 'Serie B', short: 'Serie B', logo: soccerLogo(99, { dark: false }) },
      { league: 'ger.2', country: 'ger', name: '2. Bundesliga', short: '2. BL', logo: soccerLogo(97, { dark: false }) },
      { league: 'fra.2', country: 'fra', name: 'Ligue 2', short: 'Ligue 2', logo: soccerLogo(96) },
      { league: 'ned.2', country: 'ned', name: 'Eerste Divisie', short: 'KKD', logo: soccerLogo(105) },
      { league: 'ned.cup', country: 'ned', name: 'KNVB Beker', short: 'Copa', logo: soccerLogo(2196), standings: false },
      { league: 'por.taca.portugal', country: 'por', name: 'Taça de Portugal', short: 'Taça', standings: false, leaders: false },
      { league: 'sco.2', country: 'sco', name: 'Championship escocesa', short: 'SPFL 2' },
      { league: 'sco.tennents', country: 'sco', name: 'Copa de Escocia', short: 'Copa', standings: false },
      { league: 'uefa.nations', country: 'uefa', name: 'Nations League', short: 'UNL', logo: soccerLogo(2395) },
      { league: 'uefa.wchampions', country: 'uefa', name: 'Champions femenil', short: 'UWCL', logo: soccerLogo(2408) },
      { league: 'usa.usl.1', country: 'usa', name: 'USL Championship', short: 'USL', logo: soccerLogo(2292) },
      { league: 'usa.open', country: 'usa', name: 'US Open Cup', short: 'Open Cup', logo: soccerLogo(69), standings: false },
      { league: 'mex.2', country: 'mex', name: 'Liga de Expansión', short: 'Expansión', logo: soccerLogo(2306), leaders: false },
      { league: 'mex.w.1', country: 'mex', name: 'Liga MX Femenil', short: 'Femenil' },
      { league: 'concacaf.leagues.cup', country: 'concacaf', name: 'Leagues Cup', short: 'Leagues Cup', logo: soccerLogo(2410) },
      { league: 'concacaf.gold', country: 'concacaf', name: 'Copa Oro', short: 'Copa Oro', logo: soccerLogo(59) },
      { league: 'concacaf.nations.league', country: 'concacaf', name: 'Nations League Concacaf', short: 'CNL', logo: soccerLogo(2406, { dark: false }) },
      { league: 'bra.2', country: 'bra', name: 'Brasileirão Serie B', short: 'Serie B', logo: soccerLogo(2299) },
      { league: 'bra.3', country: 'bra', name: 'Brasileirão Serie C', short: 'Serie C', standings: false, leaders: false },
      { league: 'bra.camp.paulista', country: 'bra', name: 'Paulistão', short: 'Paulista', logo: soccerLogo(2322) },
      { league: 'arg.2', country: 'arg', name: 'Primera Nacional', short: 'Nacional', logo: soccerLogo(2294) },
      { league: 'arg.copa', country: 'arg', name: 'Copa Argentina', short: 'Copa', logo: soccerLogo(2320), standings: false, leaders: false },
      { league: 'col.2', country: 'col', name: 'Primera B Colombia', short: 'Primera B', logo: soccerLogo(2295), standings: false, leaders: false },
      { league: 'col.copa', country: 'col', name: 'Copa Colombia', short: 'Copa', logo: soccerLogo(2332), leaders: false },
      { league: 'chi.2', country: 'chi', name: 'Primera B Chile', short: 'Primera B', standings: false, leaders: false },
      { league: 'conmebol.america', country: 'conmebol', name: 'Copa América', short: 'Copa América', logo: soccerLogo(83) },
      { league: 'conmebol.recopa', country: 'conmebol', name: 'Recopa Sudamericana', short: 'Recopa', logo: soccerLogo(2335), standings: false },
      { league: 'ksa.kings.cup', country: 'ksa', name: 'Copa del Rey saudí', short: "King's Cup", standings: false },
    ],
  },
  {
    id: 'basketball',
    emoji: '🏀',
    events: MATCHES,
    label: 'Baloncesto',
    leagues: [
      { league: 'nba', name: 'NBA', short: 'NBA', logo: leagueLogo('nba') },
      { league: 'wnba', name: 'WNBA', short: 'WNBA', logo: leagueLogo('wnba') },
      { league: 'mens-college-basketball', name: 'NCAA Masculino', short: 'NCAAM', logo: NCAA_LOGO },
      { league: 'womens-college-basketball', name: 'NCAA Femenino', short: 'NCAAW', logo: NCAA_LOGO },
    ],
  },
  {
    id: 'football',
    emoji: '🏈',
    events: MATCHES,
    label: 'Fútbol americano',
    leagues: [
      { league: 'nfl', name: 'NFL', short: 'NFL', logo: leagueLogo('nfl') },
      { league: 'college-football', name: 'NCAA (FBS)', short: 'NCAAF', logo: NCAA_LOGO },
      { league: 'cfl', name: 'CFL', short: 'CFL', standings: false, leaders: false },
      { league: 'ufl', name: 'UFL', short: 'UFL', logo: leagueLogo('ufl'), standings: false, leaders: false },
    ],
  },
  {
    id: 'baseball',
    emoji: '⚾',
    events: MATCHES,
    label: 'Béisbol',
    leagues: [
      { league: 'mlb', name: 'MLB', short: 'MLB', logo: leagueLogo('mlb') },
      { league: 'college-baseball', name: 'NCAA Béisbol', short: 'NCAA BSB', logo: NCAA_LOGO, leaders: false },
      { league: 'college-softball', name: 'NCAA Softbol', short: 'NCAA SB', logo: NCAA_LOGO, leaders: false },
    ],
  },
  {
    id: 'hockey',
    emoji: '🏒',
    events: MATCHES,
    label: 'Hockey',
    leagues: [
      { league: 'nhl', name: 'NHL', short: 'NHL', logo: leagueLogo('nhl') },
      { league: 'mens-college-hockey', name: 'NCAA Hockey', short: 'NCAA HKY', logo: NCAA_LOGO, leaders: false },
    ],
  },
  {
    id: 'mma',
    emoji: '🥊',
    events: EVENTOS,
    label: 'MMA',
    leagues: [{ league: 'ufc', name: 'UFC', short: 'UFC', logo: leagueLogo('ufc', { dark: false }), individual: true, standings: false, leaders: false }],
  },
  {
    id: 'tennis',
    emoji: '🎾',
    events: TORNEOS,
    label: 'Tenis',
    leagues: [
      { league: 'atp', name: 'ATP', short: 'ATP', individual: true, standings: false, leaders: false },
      { league: 'wta', name: 'WTA', short: 'WTA', individual: true, standings: false, leaders: false },
    ],
  },
  {
    id: 'golf',
    emoji: '⛳',
    events: TORNEOS,
    label: 'Golf',
    leagues: [
      { league: 'pga', name: 'PGA Tour', short: 'PGA', logo: leagueLogo('pgatour'), individual: true, standings: false },
      { league: 'lpga', name: 'LPGA Tour', short: 'LPGA', logo: leagueLogo('lpga'), individual: true, standings: false },
    ],
  },
  {
    id: 'racing',
    emoji: '🏎️',
    events: CARRERAS,
    label: 'Automovilismo',
    leagues: [
      { league: 'f1', name: 'Fórmula 1', short: 'F1', logo: leagueLogo('f1'), individual: true, leaders: false },
      { league: 'nascar-premier', name: 'NASCAR Cup', short: 'NASCAR', individual: true, leaders: false },
    ],
  },
  {
    id: 'lacrosse',
    emoji: '🥍',
    events: MATCHES,
    label: 'Lacrosse',
    leagues: [{ league: 'pll', name: 'Premier Lacrosse League', short: 'PLL', logo: leagueLogo('pll'), standings: false, leaders: false }],
  },
  {
    id: 'australian-football',
    emoji: '🏉',
    events: MATCHES,
    label: 'Fútbol australiano',
    leagues: [{ league: 'afl', name: 'AFL', short: 'AFL', logo: leagueLogo('afl', { dark: false }), standings: false, leaders: false }],
  },
]

export const ALL_LEAGUES = SPORTS.flatMap((s) =>
  s.leagues.map((l) => ({ ...l, sport: s.id, sportLabel: s.label, sportEmoji: s.emoji, events: s.events })),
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
