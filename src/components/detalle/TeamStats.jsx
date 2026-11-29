import { useState } from 'react'
import { displayValue, numericValue, translateLabel } from '../../labels.js'

// Estadísticas que no aportan en la comparación (vacías o duplicadas).
const SKIP = new Set(['Team Turnovers', 'Total Technical Fouls', 'batting', 'pitching', 'fielding', 'records'])
const VISIBLE = 12

/**
 * Comparación lado a lado de las estadísticas de los dos equipos.
 * `rows` define el orden (el mismo que en la tarjeta).
 */
export default function TeamStats({ boxscore, rows }) {
  const [showAll, setShowAll] = useState(false)
  const teams = boxscore?.teams ?? []
  if (teams.length < 2 || rows.length < 2) return null

  const byTeam = (c) => teams.find((t) => t.team?.id === c.team?.id)
  const left = byTeam(rows[0]) ?? teams[0]
  const right = byTeam(rows[1]) ?? teams[1]

  const stats = (left.stats ?? [])
    .filter((s) => !SKIP.has(s.label) && s.displayValue !== '')
    .map((s) => ({
      label: s.label,
      a: s.displayValue,
      b: right.stats?.find((x) => x.label === s.label)?.displayValue ?? '',
    }))

  if (!stats.length) return null
  // Verde = local, azul = visita, sin importar de qué lado esté
  const sideA = rows[0].homeAway === 'home' ? 'home' : 'away'
  const sideB = sideA === 'home' ? 'away' : 'home'
  const shown = showAll ? stats : stats.slice(0, VISIBLE)

  return (
    <section className="detail-section">
      <div className="section-head">
        <h3>Estadísticas</h3>
        <div className="stat-teams">
          <span className={`side--${sideA}`}>{left.team?.abbrev}</span>
          <span className={`side--${sideB}`}>{right.team?.abbrev}</span>
        </div>
      </div>

      <ul className="stat-list">
        {shown.map((s) => {
          const na = numericValue(s.label, s.a)
          const nb = numericValue(s.label, s.b)
          const total = (na ?? 0) + (nb ?? 0)
          const comparable = na != null && nb != null && total > 0
          const leftWins = comparable && na > nb
          const rightWins = comparable && nb > na
          return (
            <li key={s.label} className="stat-row">
              <span className={`stat-val ${leftWins ? 'is-better' : ''}`}>{displayValue(s.label, s.a)}</span>
              <div className="stat-mid">
                <span className="stat-label">{translateLabel(s.label)}</span>
                {comparable && (
                  <div className="stat-bars" aria-hidden="true">
                    <span className={`stat-bar stat-bar--${sideA}`} style={{ width: `${(na / total) * 100}%` }} />
                    <span className={`stat-bar stat-bar--${sideB}`} style={{ width: `${(nb / total) * 100}%` }} />
                  </div>
                )}
              </div>
              <span className={`stat-val ${rightWins ? 'is-better' : ''}`}>{displayValue(s.label, s.b)}</span>
            </li>
          )
        })}
      </ul>

      {stats.length > VISIBLE && (
        <button className="btn-ghost btn-block" onClick={() => setShowAll((v) => !v)}>
          {showAll ? 'Ver menos' : `Ver todas (${stats.length})`}
        </button>
      )}
    </section>
  )
}
