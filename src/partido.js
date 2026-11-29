// Utilidades compartidas entre la tarjeta y el detalle de partido.

export function orderCompetitors(competitors, sport) {
  const home = competitors.find((c) => c.homeAway === 'home')
  const away = competitors.find((c) => c.homeAway === 'away')
  if (!home || !away) return { rows: competitors, home, away }
  // En fútbol se lista primero al local; en ligas de EE. UU., primero la visita.
  return { rows: sport === 'soccer' ? [home, away] : [away, home], home, away }
}

export function periodLabel(sport, league, i) {
  if (sport === 'soccer') return i === 0 ? '1T' : i === 1 ? '2T' : `TE${i - 1}`
  if (sport === 'basketball' || sport === 'football') {
    const regular = league === 'mens-college-basketball' ? 2 : 4 // NCAA masculino juega 2 mitades
    return i < regular ? String(i + 1) : i === regular ? 'TE' : `TE${i - regular + 1}`
  }
  if (sport === 'hockey') return i < 3 ? String(i + 1) : i === 3 ? 'TE' : 'SO'
  return String(i + 1)
}
