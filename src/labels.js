// Traducción de las etiquetas de estadísticas que manda ESPN.
// Si una etiqueta no está aquí, se muestra tal cual.
const LABELS = {
  // Fútbol
  Fouls: 'Faltas',
  'Yellow Cards': 'Tarjetas amarillas',
  'Red Cards': 'Tarjetas rojas',
  Offsides: 'Fueras de lugar',
  'Corner Kicks': 'Tiros de esquina',
  Saves: 'Atajadas',
  Possession: 'Posesión',
  SHOTS: 'Tiros',
  'ON GOAL': 'Tiros al arco',
  'On Target %': '% de tiros al arco',
  'Penalty Goals': 'Goles de penal',
  'Penalty Kicks Taken': 'Penales cobrados',
  'Accurate Passes': 'Pases precisos',
  Passes: 'Pases',
  'Pass Completion %': '% de pases completados',
  'Accurate Crosses': 'Centros precisos',
  Crosses: 'Centros',
  'Cross %': '% de centros',
  'Long Balls': 'Balones largos',
  'Accurate Long Balls': 'Balones largos precisos',
  'Long Balls %': '% de balones largos',
  'Blocked Shots': 'Tiros bloqueados',
  'Effective Tackles': 'Entradas efectivas',
  Tackles: 'Entradas',
  'Tackle %': '% de entradas',
  Interceptions: 'Intercepciones',
  'Effective Clearances': 'Despejes efectivos',
  Clearances: 'Despejes',
  'Total Shots': 'Tiros totales',
  'Defensive Interventions': 'Intervenciones defensivas',
  Goals: 'Goles',
  Assists: 'Asistencias',
  // Baloncesto
  FG: 'Tiros de campo',
  'Field Goal %': '% de tiros de campo',
  '3PT': 'Triples',
  'Three Point %': '% de triples',
  FT: 'Tiros libres',
  'Free Throw %': '% de tiros libres',
  Rebounds: 'Rebotes',
  'Offensive Rebounds': 'Rebotes ofensivos',
  'Defensive Rebounds': 'Rebotes defensivos',
  Steals: 'Robos',
  Blocks: 'Tapones',
  Turnovers: 'Pérdidas',
  'Total Turnovers': 'Pérdidas totales',
  'Technical Fouls': 'Técnicas',
  'Flagrant Fouls': 'Flagrantes',
  'Points Conceded Off Turnovers': 'Puntos tras pérdidas',
  'Fast Break Points': 'Puntos de contraataque',
  'Points in Paint': 'Puntos en la pintura',
  'Largest Lead': 'Mayor ventaja',
  'Lead Change': 'Cambios de líder',
  'Percent Led': '% del tiempo arriba',
  Points: 'Puntos',
  // Fútbol americano
  '1st Downs': 'Primeros downs',
  'Passing 1st downs': '1.os downs por pase',
  'Rushing 1st downs': '1.os downs por carrera',
  '1st downs from penalties': '1.os downs por castigo',
  '3rd down efficiency': 'Eficiencia en 3.er down',
  '4th down efficiency': 'Eficiencia en 4.º down',
  'Total Plays': 'Jugadas totales',
  'Total Yards': 'Yardas totales',
  'Yards per Play': 'Yardas por jugada',
  'Total Drives': 'Series ofensivas',
  Passing: 'Yardas por pase',
  'Comp/Att': 'Completos/intentos',
  'Yards per pass': 'Yardas por pase (prom.)',
  'Interceptions thrown': 'Intercepciones lanzadas',
  'Sacks-Yards Lost': 'Capturas-yardas perdidas',
  Rushing: 'Yardas por carrera',
  'Rushing Attempts': 'Acarreos',
  'Yards per rush': 'Yardas por acarreo',
  'Red Zone (Made-Att)': 'Zona roja (anot.-int.)',
  Penalties: 'Castigos',
  'Fumbles lost': 'Balones sueltos perdidos',
  'Defensive / Special Teams TDs': 'TD defensivos / especiales',
  'Possession Time': 'Tiempo de posesión',
  'Passing Yards': 'Yardas por pase',
  'Rushing Yards': 'Yardas por carrera',
  'Receiving Yards': 'Yardas recibidas',
  // Hockey
  Hits: 'Golpes',
  Takeaways: 'Recuperaciones',
  Shots: 'Tiros',
  'Power Play Goals': 'Goles en power play',
  'Power Play Opportunities': 'Power plays',
  'Power Play Percentage': '% de power play',
  'Short Handed Goals': 'Goles en inferioridad',
  'Shootout Goals': 'Goles en shootout',
  'Faceoffs Won': 'Faceoffs ganados',
  'Faceoff Win Percent': '% de faceoffs',
  Giveaways: 'Pérdidas',
  'Penalty Minutes': 'Minutos de castigo',
  'Plus/Minus': '+/-',
  // Líderes
  points: 'Puntos',
  assists: 'Asistencias',
  rebounds: 'Rebotes',
  Rating: 'Valoración',
}

export function translateLabel(label) {
  return LABELS[label] ?? label
}

const PERCENT = /%|percent|porcentaje/i

/**
 * Convierte el valor de una estadística a número para dibujar la barra.
 * Devuelve null si no es comparable (por ejemplo "33-53" o "28:14").
 */
export function numericValue(label, value) {
  if (value == null || value === '') return null
  const text = String(value).trim()
  if (!/^-?\d+(\.\d+)?%?$/.test(text)) return null
  let n = parseFloat(text)
  // ESPN manda algunos porcentajes como 0.3 en vez de 30
  if (PERCENT.test(label) && n > 0 && n <= 1 && text.includes('.')) n *= 100
  return n
}

export function displayValue(label, value) {
  const n = numericValue(label, value)
  if (n != null && PERCENT.test(label)) return `${Math.round(n)}%`
  if (n != null && label === 'Possession') return `${n}%`
  return value === '' || value == null ? '—' : String(value)
}
