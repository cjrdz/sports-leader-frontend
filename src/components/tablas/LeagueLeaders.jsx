import { useState } from 'react'
import { teamLogoUrl } from '../../leagues.js'
import TeamLogo from '../TeamLogo.jsx'

// Nombres de las categorías de ESPN, por deporte. Si falta, se usa el de ESPN.
const CATEGORY_NAMES = {
  soccer: { goalsLeaders: 'Goleadores', assistsLeaders: 'Asistencias' },
  basketball: {
    pointsPerGame: 'Puntos por partido',
    assistsPerGame: 'Asistencias por partido',
    reboundsPerGame: 'Rebotes por partido',
    stealsPerGame: 'Robos por partido',
    blocksPerGame: 'Tapones por partido',
    fieldGoalPercentage: '% de tiros de campo',
    FreeThrowPct: '% de tiros libres',
    '3PointPct': '% de triples',
    '3PointsMadePerGame': 'Triples por partido',
    PER: 'Eficiencia (PER)',
    doubleDouble: 'Dobles-dobles',
    minutesPerGame: 'Minutos por partido',
    foulsPerGame: 'Faltas por partido',
    points: 'Puntos totales',
    NBARating: 'Valoración',
    avgTurnovers: 'Pérdidas por partido',
  },
  football: {
    passingYards: 'Yardas por pase',
    rushingYards: 'Yardas por carrera',
    receivingYards: 'Yardas recibidas',
    totalTackles: 'Tacleadas',
    sacks: 'Capturas',
    kickoffYards: 'Yardas en patadas de salida',
    interceptions: 'Intercepciones',
    interceptionYards: 'Yardas tras intercepción',
    passingTouchdowns: 'TD por pase',
    quarterbackRating: 'Rating de mariscal',
    rushingTouchdowns: 'TD por carrera',
    receptions: 'Recepciones',
    receivingTouchdowns: 'TD por recepción',
    totalPoints: 'Puntos totales',
    totalTouchdowns: 'TD totales',
    puntYards: 'Yardas de despeje',
    passesDefended: 'Pases defendidos',
  },
  hockey: {
    goals: 'Goles',
    assists: 'Asistencias',
    points: 'Puntos',
    plusMinus: '+/-',
    avgGoalsAgainst: 'Goles en contra por partido',
    penaltyMinutes: 'Minutos de castigo',
    savePct: '% de atajadas',
    wins: 'Victorias (porteros)',
    shutouts: 'Blanqueadas',
  },
  baseball: {
    avg: 'Promedio de bateo',
    homeRuns: 'Jonrones',
    RBIs: 'Carreras impulsadas',
    runs: 'Carreras anotadas',
    OPS: 'OPS',
    onBasePct: 'Promedio de embasado',
    slugAvg: 'Slugging',
    ERA: 'Efectividad (ERA)',
    wins: 'Victorias',
    strikeouts: 'Ponches',
    saves: 'Salvamentos',
    WHIP: 'WHIP',
    qualityStarts: 'Aperturas de calidad',
    opponentAvg: 'Promedio en contra',
    stolenBases: 'Bases robadas',
    hits: 'Hits',
    holds: 'Holds',
    MLBRating: 'Valoración',
    avgGameScore: 'Game Score promedio',
    WARBR: 'WAR',
  },
  golf: {
    officialAmount: 'Ganancias',
    cupPoints: 'Puntos',
    cutsMade: 'Cortes pasados',
    wins: 'Victorias',
    topTenFinishes: 'Top 10',
    scoringAverage: 'Promedio de golpes',
    yardsPerDrive: 'Distancia de drive',
    driveAccuracyPct: 'Precisión de drive',
    greensInRegPct: 'Greens en regulación',
    birdiesPerRound: 'Birdies por ronda',
  },
}

const THREE_DECIMALS = new Set(['avg', 'onBasePct', 'slugAvg', 'OPS', 'opponentAvg'])
const TWO_DECIMALS = new Set(['ERA', 'WHIP'])

// Valor principal a mostrar y, si hay, un detalle chico debajo.
function formatValue(sport, category, leader) {
  // Fútbol: "Matches: 11, Goals: 9" → 9 · "11 PJ"
  if (sport === 'soccer') {
    const pj = String(leader.displayValue ?? '').match(/Matches: (\d+)/)?.[1]
    return { main: leader.value ?? '—', sub: pj ? `${pj} PJ` : null }
  }
  // Béisbol: displayValue es la línea de stats completa ("179-567, 42 HR…"),
  // así que el número sale de `value`.
  if (sport === 'baseball' && leader.value != null) {
    const v = leader.value
    let main
    if (THREE_DECIMALS.has(category.name)) main = v.toFixed(3).replace(/^0(?=\.)/, '')
    else if (TWO_DECIMALS.has(category.name)) main = v.toFixed(2)
    else main = Number.isInteger(v) ? v : v.toFixed(1)
    return { main, sub: null }
  }
  return { main: leader.displayValue ?? leader.value ?? '—', sub: null }
}

function Avatar({ leader, sport, league }) {
  const [failed, setFailed] = useState(false)
  if (leader.athlete.headshot && !failed) {
    return <img className="headshot" src={leader.athlete.headshot} alt="" loading="lazy" onError={() => setFailed(true)} />
  }
  // Sin foto (fútbol casi nunca trae): logo del equipo o iniciales.
  return <TeamLogo src={teamLogoUrl(sport, league, leader.team)} label={leader.team?.abbrev || leader.athlete.name} />
}

function CategoryCard({ category, sport, league }) {
  const [expanded, setExpanded] = useState(false)
  const list = expanded ? category.leaders : category.leaders.slice(0, 5)
  const title = CATEGORY_NAMES[sport]?.[category.name] ?? category.displayName

  return (
    <section className="detail-section leader-card">
      <div className="section-head">
        <h3>{title}</h3>
        {category.abbrev && <span className="muted small">{category.abbrev}</span>}
      </div>
      <ol className="leader-list">
        {list.map((l) => {
          const { main, sub } = formatValue(sport, category, l)
          return (
            <li key={`${l.rank}-${l.athlete.id}`} className={l.rank === 1 ? 'is-first' : undefined}>
              <span className="leader-rank">{l.rank}</span>
              <Avatar leader={l} sport={sport} league={league} />
              <span className="leader-who">
                <strong>{l.athlete.name}</strong>
                {(l.team?.name || sub) && (
                  <span className="muted small leader-sub">{[l.team?.name, sub].filter(Boolean).join(' · ')}</span>
                )}
              </span>
              <span className="leader-num">{main}</span>
            </li>
          )
        })}
      </ol>
      {category.leaders.length > 5 && (
        <button className="btn-ghost btn-block" onClick={() => setExpanded((x) => !x)}>
          {expanded ? 'Ver menos' : `Ver top ${category.leaders.length}`}
        </button>
      )}
    </section>
  )
}

/** Líderes estadísticos de la liga: goleadores, asistencias, puntos, yardas… */
export default function LeagueLeaders({ data, sport, league }) {
  const categories = data?.categories ?? []
  if (!categories.length) {
    return (
      <div className="state">
        <h2>No hay líderes disponibles</h2>
        <p className="muted">ESPN no publica estadísticas de jugadores para esta liga en este momento.</p>
      </div>
    )
  }

  return (
    <div className="standings-wrap">
      {data.season && (
        <div className="standings-head">
          <span className="muted small">{data.season}</span>
        </div>
      )}
      <div className="leader-grid">
        {categories.map((c) => (
          <CategoryCard key={c.name} category={c} sport={sport} league={league} />
        ))}
      </div>
    </div>
  )
}
